import { db } from '@/lib/db';
import { AiSuggestionPreferencesForm } from '@/components/dashboard/ai-suggestion-preferences-form';
import { requireCurrentUser } from '@/lib/session';
import { AvailabilityForm } from '@/components/dashboard/availability-form';
import { normalizeAiSuggestionPreferences } from '@/lib/ai-suggestion-preferences';
import { getUserPlan } from '@/lib/stripe';
import { ProGate } from '@/components/dashboard/pro-gate';

interface TimeSlot {
  id: string;
  title?: string | null;
  color?: string | null;
  startTime: string;
  endTime: string;
}

interface DayAvailability {
  enabled: boolean;
  slots: TimeSlot[];
}

type WeeklyAvailability = Record<number, DayAvailability>;

const DEFAULT_AVAILABILITY: WeeklyAvailability = {
  0: { enabled: false, slots: [] },
  1: {
    enabled: true,
    slots: [{ id: '1', title: null, color: null, startTime: '09:00', endTime: '17:00' }],
  },
  2: {
    enabled: true,
    slots: [{ id: '2', title: null, color: null, startTime: '09:00', endTime: '17:00' }],
  },
  3: {
    enabled: true,
    slots: [{ id: '3', title: null, color: null, startTime: '09:00', endTime: '17:00' }],
  },
  4: {
    enabled: true,
    slots: [{ id: '4', title: null, color: null, startTime: '09:00', endTime: '17:00' }],
  },
  5: {
    enabled: true,
    slots: [{ id: '5', title: null, color: null, startTime: '09:00', endTime: '17:00' }],
  },
  6: { enabled: false, slots: [] },
};

async function getAvailability() {
  const user = await requireCurrentUser();

  const [data, userRecord, plan] = await Promise.all([
    db.availability.findFirst({
      where: { userId: user.id },
      include: { rules: true },
    }),
    db.user.findUnique({
      where: { id: user.id },
      select: { aiSuggestionPreferences: true },
    }),
    getUserPlan(user.id),
  ]);

  if (!data) {
    return {
      timezone: 'America/New_York',
      availability: DEFAULT_AVAILABILITY,
      aiSuggestionPreferences: normalizeAiSuggestionPreferences(userRecord?.aiSuggestionPreferences),
      canUseAiSuggestions: plan.limits.canUseAiSuggestions,
    };
  }

  const availability: WeeklyAvailability = {};
  for (let i = 0; i <= 6; i++) {
    availability[i] = { enabled: false, slots: [] };
  }

  const rules = data.rules as Array<{
    id: string;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    title?: string | null;
    color?: string | null;
  }>;

  for (const rule of rules) {
    const day = rule.dayOfWeek;
    if (!availability[day].enabled) {
      availability[day] = { enabled: true, slots: [] };
    }
    availability[day].slots.push({
      id: rule.id,
      title: rule.title ?? null,
      color: rule.color ?? null,
      startTime: rule.startTime,
      endTime: rule.endTime,
    });
  }

  return {
    timezone: data.timezone,
    availability,
    aiSuggestionPreferences: normalizeAiSuggestionPreferences(userRecord?.aiSuggestionPreferences),
    canUseAiSuggestions: plan.limits.canUseAiSuggestions,
  };
}

export default async function AvailabilityPage() {
  const { timezone, availability, aiSuggestionPreferences, canUseAiSuggestions } = await getAvailability();

  return (
    <div className="w-full space-y-4 px-4 pt-6 sm:px-7">
      {/* Header */}
      <div>
        <h1 className="text-base font-medium">Availability</h1>
        <p className="text-muted-foreground text-sm">
          Set your weekly hours to let others know when you&apos;re available
        </p>
      </div>

      <AvailabilityForm initialTimezone={timezone} initialAvailability={availability} />

      <div className="space-y-3 pt-2">
        <div>
          <h2 className="text-lg font-semibold">AI scheduling preferences</h2>
          <p className="text-muted-foreground text-sm">
            Shape how your suggested times behave inside the availability you expose to guests.
          </p>
        </div>

        {canUseAiSuggestions ? (
          <AiSuggestionPreferencesForm initialPreferences={aiSuggestionPreferences} />
        ) : (
          <ProGate
            feature="AI scheduling preferences"
            description="Guide booking suggestions with host-side preferences like avoiding back-to-back meetings or adding your own plain-language scheduling rules."
          >
            <AiSuggestionPreferencesForm initialPreferences={aiSuggestionPreferences} />
          </ProGate>
        )}
      </div>
    </div>
  );
}
