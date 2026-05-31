import 'dotenv/config';
import { PrismaClient } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'asc' },
  });

  const accounts = await prisma.account.findMany();
  const sessions = await prisma.session.findMany();
  const verifications = await prisma.verification.findMany();
  const meetingTypes = await prisma.meetingType.findMany();
  const availabilities = await prisma.availability.findMany();
  const availabilityRules = await prisma.availabilityRule.findMany();
  const availabilityExceptions = await prisma.availabilityException.findMany();
  const calendarConnections = await prisma.calendarConnection.findMany();

  const snapshot = {
    users,
    accounts,
    sessions,
    verifications,
    meetingTypes,
    availabilities,
    availabilityRules,
    availabilityExceptions,
    calendarConnections,
  };

  const snapshotPath = resolve(process.cwd(), 'prisma', 'seed-snapshot.json');
  writeFileSync(snapshotPath, JSON.stringify(snapshot, null, 2));

  console.log(`✅ Wrote snapshot to ${snapshotPath}`);
  console.log(`users: ${users.length}`);
  console.log(`accounts: ${accounts.length}`);
  console.log(`sessions: ${sessions.length}`);
  console.log(`verifications: ${verifications.length}`);
  console.log(`meetingTypes: ${meetingTypes.length}`);
  console.log(`availabilities: ${availabilities.length}`);
  console.log(`availabilityRules: ${availabilityRules.length}`);
  console.log(`availabilityExceptions: ${availabilityExceptions.length}`);
  console.log(`calendarConnections: ${calendarConnections.length}`);
}

main()
  .catch((e) => {
    console.error('❌ Error creating snapshot:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
