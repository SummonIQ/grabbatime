ALTER TABLE "meeting_types"
ADD COLUMN "conferenceProvider" TEXT NOT NULL DEFAULT 'none';

ALTER TABLE "bookings"
ADD COLUMN "conferenceProvider" TEXT,
ADD COLUMN "conferenceJoinUrl" TEXT,
ADD COLUMN "conferenceLocation" TEXT,
ADD COLUMN "conferenceEventId" TEXT;
