-- CreateTable
CREATE TABLE "page_customizations" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "logoUrl" TEXT,
    "brandColor" TEXT NOT NULL DEFAULT '#06b6d4',
    "accentColor" TEXT NOT NULL DEFAULT '#f59e0b',
    "headline" TEXT,
    "subheadline" TEXT,
    "backgroundStyle" TEXT NOT NULL DEFAULT 'aurora',
    "showPoweredBy" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "page_customizations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "page_customizations_userId_key" ON "page_customizations"("userId");

-- AddForeignKey
ALTER TABLE "page_customizations" ADD CONSTRAINT "page_customizations_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
