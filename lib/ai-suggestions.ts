import { db } from '@/lib/db';
import { endOfDay, getDay, getHours, isBefore, isAfter, startOfDay, subDays } from 'date-fns';
import { normalizeAiSuggestionPreferences } from '@/lib/ai-suggestion-preferences';

type UserDelegate = {
  findUnique: (args: unknown) => Promise<unknown>;
};

const userTable = (db as unknown as { user: UserDelegate }).user;

interface Suggestion {
  time: string;
  score: number;
  reason: string;
}

function getCustomInstructionAdjustments(
  customInstructions: string,
  hour: number,
  targetDayOfWeek: number,
  candidateStart: Date,
  candidateEnd: Date
) {
  const text = customInstructions.toLowerCase();
  if (!text) {
    return { delta: 0, reasons: [] as string[] };
  }

  let delta = 0;
  const reasons: string[] = [];

  const penalize = (amount: number, reason: string) => {
    delta -= amount;
    reasons.push(reason);
  };

  const boost = (amount: number, reason: string) => {
    delta += amount;
    reasons.push(reason);
  };

  if ((text.includes('friday') || text.includes('fridays')) && targetDayOfWeek === 5) {
    penalize(4, 'Keeps Fridays lighter');
  }

  if (
    (text.includes('monday') || text.includes('mondays')) &&
    text.includes('avoid') &&
    targetDayOfWeek === 1
  ) {
    penalize(4, 'Avoids Mondays');
  }

  if (
    (text.includes('lunch') || text.includes('12pm') || text.includes('12 pm') || text.includes('noon')) &&
    hour >= 12 &&
    hour < 13
  ) {
    penalize(5, 'Keeps lunch open');
  }

  if (
    (text.includes('after 3') || text.includes('after 3pm') || text.includes('after 15:00')) &&
    hour >= 15
  ) {
    penalize(4, 'Avoids late-day stacking');
  }

  if (
    (text.includes('late-morning') || text.includes('late morning') || text.includes('late mornings')) &&
    hour >= 10 &&
    hour < 12
  ) {
    boost(3, 'Favors late-morning slots');
  }

  if (
    (text.includes('tuesday through thursday') ||
      text.includes('tue-thu') ||
      text.includes('tues-thurs') ||
      text.includes('midweek')) &&
    targetDayOfWeek >= 2 &&
    targetDayOfWeek <= 4
  ) {
    boost(3, 'Favors midweek slots');
  }

  const bufferMatch = text.match(/(\d+)\s*-?\s*minute buffer/);
  if (bufferMatch) {
    const bufferMinutes = Number(bufferMatch[1]);
    if (!Number.isNaN(bufferMinutes) && bufferMinutes > 0) {
      const candidateStartMs = candidateStart.getTime();
      const candidateEndMs = candidateEnd.getTime();
      if (
        candidateStartMs - startOfDay(candidateStart).getTime() < bufferMinutes * 60 * 1000 ||
        endOfDay(candidateEnd).getTime() - candidateEndMs < bufferMinutes * 60 * 1000
      ) {
        penalize(2, 'Leaves more breathing room');
      }
    }
  }

  return { delta, reasons };
}

export async function getSmartSuggestions(
  userId: string,
  meetingTypeId: string,
  date: string,
  durationMinutes = 60
): Promise<Suggestion[]> {
  const targetDate = new Date(date);
  const targetDayOfWeek = getDay(targetDate);
  const ninetyDaysAgo = subDays(new Date(), 90);
  const targetDayStart = startOfDay(targetDate);
  const targetDayEnd = endOfDay(targetDate);

  const [recentBookings, targetDayBookings, user] = await Promise.all([
    db.booking.findMany({
      where: {
        userId,
        meetingTypeId,
        status: 'confirmed',
        startTime: { gte: ninetyDaysAgo },
      },
      select: {
        startTime: true,
      },
    }),
    db.booking.findMany({
      where: {
        userId,
        status: 'confirmed',
        startTime: { lt: targetDayEnd },
        endTime: { gt: targetDayStart },
      },
      select: {
        startTime: true,
        endTime: true,
      },
    }),
    userTable.findUnique({
      where: { id: userId },
      select: { aiSuggestionPreferences: true },
    }),
  ]);

  if (recentBookings.length === 0) {
    return [];
  }

  const preferences = normalizeAiSuggestionPreferences(
    (user as { aiSuggestionPreferences?: unknown } | null)?.aiSuggestionPreferences
  );

  // Count bookings per hour slot
  const hourCounts: Record<number, number> = {};
  // Count bookings per day-of-week
  const dayCounts: Record<number, number> = {};
  // Count bookings per hour on same day-of-week
  const dayHourCounts: Record<string, number> = {};

  for (const booking of recentBookings) {
    const hour = getHours(booking.startTime);
    const dow = getDay(booking.startTime);

    hourCounts[hour] = (hourCounts[hour] || 0) + 1;
    dayCounts[dow] = (dayCounts[dow] || 0) + 1;

    const key = `${dow}-${hour}`;
    dayHourCounts[key] = (dayHourCounts[key] || 0) + 1;
  }

  const dayNames = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];

  // Score each hour slot (business hours 8-18)
  const scored: Suggestion[] = [];

  for (let hour = 8; hour <= 17; hour++) {
    const hourPopularity = hourCounts[hour] || 0;
    const dayPopularity = dayCounts[targetDayOfWeek] || 0;
    const dayHourKey = `${targetDayOfWeek}-${hour}`;
    const dayHourPopularity = dayHourCounts[dayHourKey] || 0;

    // Weighted score: specific day+hour combo matters most
    let score = dayHourPopularity * 3 + hourPopularity * 2 + dayPopularity;

    if (score === 0) continue;

    const timeStr = `${hour.toString().padStart(2, '0')}:00`;
    const reasons: string[] = [];
    const candidateStart = new Date(targetDate);
    candidateStart.setHours(hour, 0, 0, 0);
    const candidateEnd = new Date(candidateStart.getTime() + durationMinutes * 60 * 1000);

    if (dayHourPopularity > 0) {
      reasons.push(`Popular on ${dayNames[targetDayOfWeek]} at this time`);
    } else if (hourPopularity >= dayPopularity) {
      reasons.push('Popular time slot');
    } else {
      reasons.push(`Most bookings on ${dayNames[targetDayOfWeek]}`);
    }

    if (preferences.keepMorningsClear && hour < 12) {
      score -= 4;
      reasons.push('Keeps your morning open');
    }

    if (preferences.keepAfternoonsClear && hour >= 12) {
      score -= 4;
      reasons.push('Keeps your afternoon open');
    }

    if (preferences.preferEarlierHours && !preferences.keepMorningsClear) {
      if (hour < 12) {
        score += 2;
        reasons.push('Leans earlier in the day');
      } else if (hour >= 15) {
        score -= 1;
      }
    }

    if (preferences.preferLaterHours && !preferences.keepAfternoonsClear) {
      if (hour >= 13) {
        score += 2;
        reasons.push('Leans later in the day');
      } else if (hour < 10) {
        score -= 1;
      }
    }

    if (preferences.avoidBackToBack) {
      const collidesWithNeighbor = targetDayBookings.some((booking) => {
        const gapAfterExisting = candidateStart.getTime() - booking.endTime.getTime();
        const gapBeforeExisting = booking.startTime.getTime() - candidateEnd.getTime();
        const closeAfterExisting = gapAfterExisting >= 0 && gapAfterExisting < 30 * 60 * 1000;
        const closeBeforeExisting = gapBeforeExisting >= 0 && gapBeforeExisting < 30 * 60 * 1000;
        const overlaps = isBefore(candidateStart, booking.endTime) && isAfter(candidateEnd, booking.startTime);
        return closeAfterExisting || closeBeforeExisting || overlaps;
      });

      if (collidesWithNeighbor) {
        score -= 6;
        reasons.push('Avoids back-to-back meetings');
      }
    }

    if (preferences.customInstructions) {
      const customAdjustments = getCustomInstructionAdjustments(
        preferences.customInstructions,
        hour,
        targetDayOfWeek,
        candidateStart,
        candidateEnd
      );
      score += customAdjustments.delta;
      reasons.push(...customAdjustments.reasons);
    }

    if (score <= 0) {
      continue;
    }

    scored.push({ time: timeStr, score, reason: reasons[0] || 'Suggested for you' });
  }

  // Sort by score descending, return top 5
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 5);
}
