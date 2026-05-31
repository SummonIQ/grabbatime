-- AlterTable: Add Stripe Connect account to users
ALTER TABLE "users" ADD COLUMN "stripeConnectAccountId" TEXT;

-- AlterTable: Add payment fields to meeting_types
ALTER TABLE "meeting_types" ADD COLUMN "requirePayment" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "meeting_types" ADD COLUMN "paymentAmount" INTEGER;
ALTER TABLE "meeting_types" ADD COLUMN "paymentCurrency" TEXT NOT NULL DEFAULT 'usd';

-- AlterTable: Add payment tracking to bookings
ALTER TABLE "bookings" ADD COLUMN "stripePaymentIntentId" TEXT;
ALTER TABLE "bookings" ADD COLUMN "paymentStatus" TEXT;
