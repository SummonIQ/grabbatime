import 'dotenv/config';
import { PrismaClient } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

type BookingActionTokenDelegate = {
  deleteMany: (args?: unknown) => Promise<unknown>;
};

type BookingReminderDelegate = {
  deleteMany: (args?: unknown) => Promise<unknown>;
};

const bookingActionToken = (
  prisma as unknown as { bookingActionToken?: BookingActionTokenDelegate }
).bookingActionToken;

const bookingReminder = (prisma as unknown as { bookingReminder?: BookingReminderDelegate })
  .bookingReminder;

type SeedSnapshot = {
  users: Array<{
    id: string;
    email: string;
    name: string | null;
    emailVerified: boolean;
    image: string | null;
    password: string | null;
    notifyBookings: boolean;
    notifyReminders: boolean;
    notifyCancellations: boolean;
  }>;
  accounts: Array<{
    id: string;
    userId: string;
    accountId: string;
    providerId: string;
    accessToken: string | null;
    accessTokenExpiresAt: string | null;
    refreshToken: string | null;
    refreshTokenExpiresAt: string | null;
    idToken: string | null;
    scope: string | null;
    password: string | null;
  }>;
  sessions?: Array<{
    id: string;
    token: string;
    userId: string;
    expiresAt: string;
    ipAddress: string | null;
    userAgent: string | null;
  }>;
  verifications?: Array<{
    id: string;
    identifier: string;
    value: string;
    expiresAt: string;
    createdAt: string | null;
    updatedAt: string | null;
  }>;
  meetingTypes: Array<{
    id: string;
    userId: string;
    name: string;
    description: string | null;
    duration: number;
    slug: string;
    color: string | null;
    isActive: boolean;
    bufferBefore: number;
    bufferAfter: number;
    minNoticeMinutes?: number;
    maxBookingWindowDays?: number | null;
    maxBookingsPerDay?: number | null;
    maxBookingsPerWeek?: number | null;
  }>;
  availabilities: Array<{
    id: string;
    userId: string;
    timezone: string;
    isDefault: boolean;
  }>;
  availabilityRules: Array<{
    id: string;
    availabilityId: string;
    dayOfWeek: number;
    title: string | null;
    color: string | null;
    startTime: string;
    endTime: string;
  }>;
  availabilityExceptions: Array<{
    id: string;
    userId: string;
    startTime: string;
    endTime: string;
    reason: string | null;
  }>;
  calendarConnections: Array<{
    id: string;
    userId: string;
    provider: string;
    providerAccountId: string;
    accessToken: string;
    refreshToken: string | null;
    expiresAt: string | null;
    calendarId: string;
    calendarName: string;
    isPrimary: boolean;
  }>;
};

function readSnapshot(): SeedSnapshot | null {
  const snapshotPath = resolve(process.cwd(), 'prisma', 'seed-snapshot.json');
  if (!existsSync(snapshotPath)) return null;

  const raw = readFileSync(snapshotPath, 'utf-8');
  return JSON.parse(raw) as SeedSnapshot;
}

async function main() {
  console.log('🌱 Seeding database...');

  const snapshot = readSnapshot();
  const shouldRestoreSnapshot = Boolean(snapshot?.users?.length);

  // Clean existing data (in reverse dependency order)
  if (bookingActionToken) {
    await bookingActionToken.deleteMany();
  }
  if (bookingReminder) {
    await bookingReminder.deleteMany();
  }
  await prisma.booking.deleteMany();
  await prisma.availabilityException.deleteMany();
  await prisma.availabilityRule.deleteMany();
  await prisma.availability.deleteMany();
  await prisma.meetingType.deleteMany();
  await prisma.teamMember.deleteMany();
  await prisma.team.deleteMany();
  await prisma.calendarConnection.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.verification.deleteMany();
  await prisma.user.deleteMany();

  console.log('🧹 Cleaned existing data');

  if (shouldRestoreSnapshot && snapshot) {
    await prisma.user.createMany({
      data: snapshot.users.map((u) => ({
        id: u.id,
        email: u.email,
        name: u.name,
        emailVerified: u.emailVerified,
        image: u.image,
        password: u.password,
        notifyBookings: u.notifyBookings,
        notifyReminders: u.notifyReminders,
        notifyCancellations: u.notifyCancellations,
      })),
    });

    if (snapshot.accounts.length > 0) {
      await prisma.account.createMany({
        data: snapshot.accounts.map((a) => ({
          id: a.id,
          userId: a.userId,
          accountId: a.accountId,
          providerId: a.providerId,
          accessToken: a.accessToken,
          accessTokenExpiresAt: a.accessTokenExpiresAt,
          refreshToken: a.refreshToken,
          refreshTokenExpiresAt: a.refreshTokenExpiresAt,
          idToken: a.idToken,
          scope: a.scope,
          password: a.password,
        })),
      });
    }

    if (snapshot.sessions && snapshot.sessions.length > 0) {
      await prisma.session.createMany({
        data: snapshot.sessions.map((s) => ({
          id: s.id,
          token: s.token,
          userId: s.userId,
          expiresAt: s.expiresAt,
          ipAddress: s.ipAddress,
          userAgent: s.userAgent,
        })),
      });
    }

    if (snapshot.verifications && snapshot.verifications.length > 0) {
      await prisma.verification.createMany({
        data: snapshot.verifications.map((v) => ({
          id: v.id,
          identifier: v.identifier,
          value: v.value,
          expiresAt: v.expiresAt,
          createdAt: v.createdAt,
          updatedAt: v.updatedAt,
        })),
      });
    }

    if (snapshot.meetingTypes.length > 0) {
      await prisma.meetingType.createMany({
        data: snapshot.meetingTypes.map((mt) => ({
          id: mt.id,
          userId: mt.userId,
          name: mt.name,
          description: mt.description,
          duration: mt.duration,
          slug: mt.slug,
          color: mt.color,
          isActive: mt.isActive,
          bufferBefore: mt.bufferBefore,
          bufferAfter: mt.bufferAfter,
          minNoticeMinutes: mt.minNoticeMinutes ?? 0,
          maxBookingWindowDays: mt.maxBookingWindowDays ?? null,
          maxBookingsPerDay: mt.maxBookingsPerDay ?? null,
          maxBookingsPerWeek: mt.maxBookingsPerWeek ?? null,
        })),
      });
    }

    if (snapshot.availabilities.length > 0) {
      await prisma.availability.createMany({
        data: snapshot.availabilities.map((a) => ({
          id: a.id,
          userId: a.userId,
          timezone: a.timezone,
          isDefault: a.isDefault,
        })),
      });
    }

    if (snapshot.availabilityRules.length > 0) {
      await prisma.availabilityRule.createMany({
        data: snapshot.availabilityRules.map((r) => ({
          id: r.id,
          availabilityId: r.availabilityId,
          dayOfWeek: r.dayOfWeek,
          title: r.title,
          color: r.color,
          startTime: r.startTime,
          endTime: r.endTime,
        })),
      });
    }

    if (snapshot.availabilityExceptions.length > 0) {
      await prisma.availabilityException.createMany({
        data: snapshot.availabilityExceptions.map((e) => ({
          id: e.id,
          userId: e.userId,
          startTime: e.startTime,
          endTime: e.endTime,
          reason: e.reason,
        })),
      });
    }

    if (snapshot.calendarConnections.length > 0) {
      await prisma.calendarConnection.createMany({
        data: snapshot.calendarConnections.map((c) => ({
          id: c.id,
          userId: c.userId,
          provider: c.provider,
          providerAccountId: c.providerAccountId,
          accessToken: c.accessToken,
          refreshToken: c.refreshToken,
          expiresAt: c.expiresAt,
          calendarId: c.calendarId,
          calendarName: c.calendarName,
          isPrimary: c.isPrimary,
        })),
      });
    }

    for (const u of snapshot.users) {
      const existingAvailabilityCount = await prisma.availability.count({
        where: { userId: u.id },
      });

      if (existingAvailabilityCount > 0) continue;

      const availability = await prisma.availability.create({
        data: {
          userId: u.id,
          timezone: 'UTC',
          isDefault: true,
        },
      });

      const weekdayRules = [];
      for (let day = 1; day <= 5; day++) {
        weekdayRules.push({
          availabilityId: availability.id,
          dayOfWeek: day,
          startTime: '09:00',
          endTime: '12:00',
        });
        weekdayRules.push({
          availabilityId: availability.id,
          dayOfWeek: day,
          startTime: '13:00',
          endTime: '17:00',
        });
      }

      await prisma.availabilityRule.createMany({
        data: weekdayRules,
      });
    }

    console.log('✅ Restored seed snapshot successfully!');
    console.log('');
    console.log('Users restored:', snapshot.users.length);
    console.log('Meeting types restored:', snapshot.meetingTypes.length);
    return;
  }

  // Create demo user
  // Note: Password is "demo1234" - for local development only
  // In production, use proper auth flows
  const demoUser = await prisma.user.create({
    data: {
      id: 'demo-user-001',
      email: 'demo@grabbatime.com',
      name: 'Demo User',
      emailVerified: true,
    },
  });
  console.log('👤 Created demo user:', demoUser.email);

  // Create meeting types
  const meetingTypes = await Promise.all([
    prisma.meetingType.create({
      data: {
        id: 'mt-quick-chat',
        userId: demoUser.id,
        name: '15-Minute Quick Chat',
        description: 'A quick call to discuss a specific question or topic.',
        duration: 15,
        slug: 'quick-chat',
        color: '#10b981',
        isActive: true,
        bufferBefore: 0,
        bufferAfter: 5,
      },
    }),
    prisma.meetingType.create({
      data: {
        id: 'mt-consultation',
        userId: demoUser.id,
        name: '30-Minute Consultation',
        description: 'A standard consultation to discuss your needs and how we can help.',
        duration: 30,
        slug: '30-minute-consultation',
        color: '#3b82f6',
        isActive: true,
        bufferBefore: 5,
        bufferAfter: 5,
      },
    }),
    prisma.meetingType.create({
      data: {
        id: 'mt-deep-dive',
        userId: demoUser.id,
        name: '60-Minute Deep Dive',
        description: 'An in-depth session for complex topics requiring detailed discussion.',
        duration: 60,
        slug: 'deep-dive',
        color: '#8b5cf6',
        isActive: true,
        bufferBefore: 10,
        bufferAfter: 10,
      },
    }),
  ]);
  console.log(`📅 Created ${meetingTypes.length} meeting types`);

  // Create default availability (Mon-Fri, 9am-5pm)
  const availability = await prisma.availability.create({
    data: {
      id: 'avail-default',
      userId: demoUser.id,
      timezone: 'America/New_York',
      isDefault: true,
    },
  });

  // Create availability rules for weekdays
  const weekdayRules = [];
  for (let day = 1; day <= 5; day++) {
    // Monday (1) to Friday (5)
    weekdayRules.push({
      availabilityId: availability.id,
      dayOfWeek: day,
      startTime: '09:00',
      endTime: '12:00',
    });
    weekdayRules.push({
      availabilityId: availability.id,
      dayOfWeek: day,
      startTime: '13:00',
      endTime: '17:00',
    });
  }

  await prisma.availabilityRule.createMany({
    data: weekdayRules,
  });
  console.log('⏰ Created default availability (Mon-Fri, 9am-12pm & 1pm-5pm EST)');

  // Create sample bookings
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(10, 0, 0, 0);

  const nextWeek = new Date(now);
  nextWeek.setDate(nextWeek.getDate() + 7);
  nextWeek.setHours(14, 0, 0, 0);

  const lastWeek = new Date(now);
  lastWeek.setDate(lastWeek.getDate() - 7);
  lastWeek.setHours(11, 0, 0, 0);

  const bookings = await Promise.all([
    // Upcoming booking tomorrow
    prisma.booking.create({
      data: {
        meetingTypeId: meetingTypes[1].id, // 30-min consultation
        userId: demoUser.id,
        startTime: tomorrow,
        endTime: new Date(tomorrow.getTime() + 30 * 60 * 1000),
        guestName: 'Alice Johnson',
        guestEmail: 'alice@example.com',
        guestNotes: 'Looking forward to discussing the new project proposal.',
        status: 'confirmed',
        timezone: 'America/New_York',
      },
    }),
    // Upcoming booking next week
    prisma.booking.create({
      data: {
        meetingTypeId: meetingTypes[2].id, // 60-min deep dive
        userId: demoUser.id,
        startTime: nextWeek,
        endTime: new Date(nextWeek.getTime() + 60 * 60 * 1000),
        guestName: 'Bob Smith',
        guestEmail: 'bob@example.com',
        guestNotes: 'Need to review the technical architecture in detail.',
        status: 'confirmed',
        timezone: 'America/Los_Angeles',
      },
    }),
    // Past booking (for history)
    prisma.booking.create({
      data: {
        meetingTypeId: meetingTypes[0].id, // 15-min quick chat
        userId: demoUser.id,
        startTime: lastWeek,
        endTime: new Date(lastWeek.getTime() + 15 * 60 * 1000),
        guestName: 'Carol Williams',
        guestEmail: 'carol@example.com',
        guestNotes: 'Quick follow-up on the budget approval.',
        status: 'confirmed',
        timezone: 'Europe/London',
      },
    }),
    // Cancelled booking
    prisma.booking.create({
      data: {
        meetingTypeId: meetingTypes[1].id,
        userId: demoUser.id,
        startTime: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
        endTime: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000 + 30 * 60 * 1000),
        guestName: 'David Brown',
        guestEmail: 'david@example.com',
        status: 'cancelled',
        timezone: 'America/Chicago',
      },
    }),
  ]);
  console.log(`📝 Created ${bookings.length} sample bookings`);

  // Create a demo team
  const team = await prisma.team.create({
    data: {
      id: 'team-demo',
      name: 'Demo Team',
      slug: 'demo-team',
    },
  });

  await prisma.teamMember.create({
    data: {
      teamId: team.id,
      userId: demoUser.id,
      role: 'owner',
    },
  });
  console.log('👥 Created demo team');

  console.log('✅ Database seeded successfully!');
  console.log('');
  console.log('📧 Demo user credentials:');
  console.log('   Email: demo@grabbatime.com');
  console.log('   (Use magic link or OAuth for authentication)');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
