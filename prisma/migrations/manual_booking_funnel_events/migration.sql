-- CreateTable
CREATE TABLE "booking_funnel_events" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "meetingTypeId" TEXT NOT NULL,
    "bookingId" TEXT,
    "eventType" TEXT NOT NULL,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "booking_funnel_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "booking_funnel_events_userId_createdAt_idx" ON "booking_funnel_events"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "booking_funnel_events_meetingTypeId_createdAt_idx" ON "booking_funnel_events"("meetingTypeId", "createdAt");

-- CreateIndex
CREATE INDEX "booking_funnel_events_eventType_createdAt_idx" ON "booking_funnel_events"("eventType", "createdAt");
