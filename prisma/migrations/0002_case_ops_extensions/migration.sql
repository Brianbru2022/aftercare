-- AlterEnum
ALTER TYPE "public"."CaseEventType" ADD VALUE IF NOT EXISTS 'COMMUNICATION_ADDED';
ALTER TYPE "public"."CaseEventType" ADD VALUE IF NOT EXISTS 'DOCUMENT_ADDED';

-- AlterEnum
ALTER TYPE "public"."AuditEventType" ADD VALUE IF NOT EXISTS 'COMMUNICATION_ADDED';
ALTER TYPE "public"."AuditEventType" ADD VALUE IF NOT EXISTS 'APPOINTMENT_ADDED';
ALTER TYPE "public"."AuditEventType" ADD VALUE IF NOT EXISTS 'DOCUMENT_ADDED';

-- CreateEnum
CREATE TYPE "public"."CommunicationType" AS ENUM ('PHONE', 'EMAIL_INCOMING', 'EMAIL_OUTGOING', 'VISIT', 'LETTER');

-- CreateEnum
CREATE TYPE "public"."CommunicationDirection" AS ENUM ('INCOMING', 'OUTGOING');

-- CreateEnum
CREATE TYPE "public"."CommunicationTone" AS ENUM ('COMPLAINT', 'NEUTRAL', 'POSITIVE');

-- CreateEnum
CREATE TYPE "public"."DocumentType" AS ENUM ('PHOTO', 'DOCUMENT');

-- CreateTable
CREATE TABLE "public"."Communication" (
    "id" TEXT NOT NULL,
    "caseId" TEXT NOT NULL,
    "plotId" TEXT NOT NULL,
    "interactionAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "interactionType" "public"."CommunicationType" NOT NULL,
    "direction" "public"."CommunicationDirection" NOT NULL,
    "summary" TEXT NOT NULL,
    "detailNotes" TEXT NOT NULL,
    "staffUserId" TEXT NOT NULL,
    "followUpRequired" BOOLEAN NOT NULL DEFAULT false,
    "followUpDate" TIMESTAMP(3),
    "tone" "public"."CommunicationTone" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Communication_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Document" (
    "id" TEXT NOT NULL,
    "caseId" TEXT,
    "plotId" TEXT,
    "fileName" TEXT NOT NULL,
    "storagePath" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "mimeType" TEXT NOT NULL,
    "documentType" "public"."DocumentType" NOT NULL,
    "uploadedById" TEXT NOT NULL,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Document_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Communication_caseId_interactionAt_idx" ON "public"."Communication"("caseId", "interactionAt");
CREATE INDEX "Communication_plotId_interactionAt_idx" ON "public"."Communication"("plotId", "interactionAt");
CREATE INDEX "Document_caseId_uploadedAt_idx" ON "public"."Document"("caseId", "uploadedAt");
CREATE INDEX "Document_plotId_uploadedAt_idx" ON "public"."Document"("plotId", "uploadedAt");

-- AddForeignKey
ALTER TABLE "public"."Communication" ADD CONSTRAINT "Communication_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "public"."Case"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."Communication" ADD CONSTRAINT "Communication_plotId_fkey" FOREIGN KEY ("plotId") REFERENCES "public"."Plot"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."Communication" ADD CONSTRAINT "Communication_staffUserId_fkey" FOREIGN KEY ("staffUserId") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "public"."Document" ADD CONSTRAINT "Document_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "public"."Case"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."Document" ADD CONSTRAINT "Document_plotId_fkey" FOREIGN KEY ("plotId") REFERENCES "public"."Plot"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."Document" ADD CONSTRAINT "Document_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
