-- CreateEnum
CREATE TYPE "BookingReminderType" AS ENUM ('h24', 'h1');

-- CreateTable
CREATE TABLE "booking_reminders" (
    "id" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "type" "BookingReminderType" NOT NULL,
    "scheduledFor" TIMESTAMP(3) NOT NULL,
    "claimedAt" TIMESTAMP(3),
    "sentAt" TIMESTAMP(3),
    "cancelledAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "booking_reminders_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "booking_reminders_scheduledFor_idx" ON "booking_reminders"("scheduledFor");

-- CreateIndex
CREATE INDEX "booking_reminders_claimedAt_idx" ON "booking_reminders"("claimedAt");

-- CreateIndex
CREATE INDEX "booking_reminders_sentAt_idx" ON "booking_reminders"("sentAt");

-- CreateIndex
CREATE UNIQUE INDEX "booking_reminders_bookingId_type_key" ON "booking_reminders"("bookingId", "type");

-- AddForeignKey
ALTER TABLE "booking_reminders" ADD CONSTRAINT "booking_reminders_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "bookings"("id") ON DELETE CASCADE ON UPDATE CASCADE;
