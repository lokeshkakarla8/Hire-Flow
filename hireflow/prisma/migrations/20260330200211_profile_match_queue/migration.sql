-- AlterTable
ALTER TABLE "JobApplication" ADD COLUMN "lastMatchAt" DATETIME;
ALTER TABLE "JobApplication" ADD COLUMN "matchScore" REAL;
ALTER TABLE "JobApplication" ADD COLUMN "matchSummary" TEXT;

-- AlterTable
ALTER TABLE "User" ADD COLUMN "headline" TEXT;
ALTER TABLE "User" ADD COLUMN "resumeFileName" TEXT;
ALTER TABLE "User" ADD COLUMN "resumeText" TEXT;
ALTER TABLE "User" ADD COLUMN "resumeUpdatedAt" DATETIME;
ALTER TABLE "User" ADD COLUMN "skills" TEXT;

-- CreateTable
CREATE TABLE "ApplyJob" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "jobApplicationId" TEXT,
    "targetUrl" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "statusDetail" TEXT,
    "lastError" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ApplyJob_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ApplyJob_jobApplicationId_fkey" FOREIGN KEY ("jobApplicationId") REFERENCES "JobApplication" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "ApplyJob_userId_idx" ON "ApplyJob"("userId");

-- CreateIndex
CREATE INDEX "ApplyJob_status_idx" ON "ApplyJob"("status");
