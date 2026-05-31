-- CreateEnum
CREATE TYPE "BookingActionTokenType" AS ENUM ('manage', 'cancel', 'reschedule');

-- AlterTable
ALTER TABLE "availability_rules" ADD COLUMN     "color" TEXT,
ADD COLUMN     "title" TEXT;

-- AlterTable
ALTER TABLE "meeting_types" ADD COLUMN     "maxBookingWindowDays" INTEGER,
ADD COLUMN     "maxBookingsPerDay" INTEGER,
ADD COLUMN     "maxBookingsPerWeek" INTEGER,
ADD COLUMN     "minNoticeMinutes" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "notifyBookings" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "notifyCancellations" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "notifyReminders" BOOLEAN NOT NULL DEFAULT true;

-- CreateTable
CREATE TABLE "availability_exceptions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "startTime" TIMESTAMP(3) NOT NULL,
    "endTime" TIMESTAMP(3) NOT NULL,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "availability_exceptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "booking_action_tokens" (
    "id" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "type" "BookingActionTokenType" NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "booking_action_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "booking_action_tokens_tokenHash_key" ON "booking_action_tokens"("tokenHash");

-- CreateIndex
CREATE INDEX "booking_action_tokens_bookingId_idx" ON "booking_action_tokens"("bookingId");

-- AddForeignKey
ALTER TABLE "availability_exceptions" ADD CONSTRAINT "availability_exceptions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking_action_tokens" ADD CONSTRAINT "booking_action_tokens_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "bookings"("id") ON DELETE CASCADE ON UPDATE CASCADE;
