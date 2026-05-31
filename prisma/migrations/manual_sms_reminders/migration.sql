-- Add guestPhone to bookings
ALTER TABLE "bookings" ADD COLUMN "guestPhone" TEXT;

-- Add channel to booking_reminders
ALTER TABLE "booking_reminders" ADD COLUMN "channel" TEXT NOT NULL DEFAULT 'email';

-- Add smsRemindersEnabled to meeting_types
ALTER TABLE "meeting_types" ADD COLUMN "smsRemindersEnabled" BOOLEAN NOT NULL DEFAULT false;

-- Drop old unique constraint and create new one that includes channel
ALTER TABLE "booking_reminders" DROP CONSTRAINT "booking_reminders_bookingId_type_key";
ALTER TABLE "booking_reminders" ADD CONSTRAINT "booking_reminders_bookingId_type_channel_key" UNIQUE ("bookingId", "type", "channel");
