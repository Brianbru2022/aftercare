-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "public"."UserRole" AS ENUM ('ADMIN', 'DIRECTOR', 'AFTERCARE_MANAGER', 'COORDINATOR', 'SITE_MANAGER');

-- CreateEnum
CREATE TYPE "public"."SiteStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'COMPLETED');

-- CreateEnum
CREATE TYPE "public"."PlotStatus" AS ENUM ('ACTIVE', 'COMPLETED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "public"."CaseStatus" AS ENUM ('NEW', 'TRIAGE', 'IN_PROGRESS', 'AWAITING_CONTRACTOR', 'AWAITING_CUSTOMER', 'COMPLETED', 'CLOSED', 'REOPENED');

-- CreateEnum
CREATE TYPE "public"."CaseSeverity" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'URGENT');

-- CreateEnum
CREATE TYPE "public"."NextActionType" AS ENUM ('CALL_CUSTOMER', 'CHASE_CONTRACTOR', 'REVIEW_INTERNAL', 'ARRANGE_APPOINTMENT', 'SITE_INSPECTION', 'UPDATE_RECORD', 'CLOSE_CASE', 'OTHER');

-- CreateEnum
CREATE TYPE "public"."AppointmentStatus" AS ENUM ('NOT_ARRANGED', 'REQUESTED', 'CONFIRMED', 'MISSED', 'COMPLETED', 'RESCHEDULED');

-- CreateEnum
CREATE TYPE "public"."AppointmentWindow" AS ENUM ('AM', 'PM', 'ALL_DAY');

-- CreateEnum
CREATE TYPE "public"."CostEntryType" AS ENUM ('ESTIMATE', 'ACTUAL');

-- CreateEnum
CREATE TYPE "public"."CaseEventType" AS ENUM ('CASE_CREATED', 'STATUS_CHANGED', 'OWNER_ASSIGNED', 'CASE_UPDATED', 'NOTE_ADDED', 'APPOINTMENT_ADDED', 'COST_ADDED');

-- CreateEnum
CREATE TYPE "public"."CaseEventRelatedType" AS ENUM ('STATUS_HISTORY', 'ASSIGNMENT', 'APPOINTMENT', 'COST', 'NOTE', 'COMMUNICATION');

-- CreateEnum
CREATE TYPE "public"."AuditEntityType" AS ENUM ('SITE', 'PLOT', 'CASE', 'USER');

-- CreateEnum
CREATE TYPE "public"."AuditEventType" AS ENUM ('CREATED', 'UPDATED', 'STATUS_CHANGED', 'ASSIGNED', 'LOGIN');

-- CreateTable
CREATE TABLE "public"."User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "public"."UserRole" NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Site" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT,
    "region" TEXT,
    "status" "public"."SiteStatus" NOT NULL DEFAULT 'ACTIVE',
    "activeFlag" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Site_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Plot" (
    "id" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "plotNumber" TEXT NOT NULL,
    "addressLine1" TEXT NOT NULL,
    "addressLine2" TEXT,
    "town" TEXT,
    "postcode" TEXT,
    "propertyType" TEXT,
    "bedrooms" INTEGER,
    "legalCompletionDate" TIMESTAMP(3),
    "handoverDate" TIMESTAMP(3),
    "plotStatus" "public"."PlotStatus" NOT NULL DEFAULT 'ACTIVE',
    "completedFlag" BOOLEAN NOT NULL DEFAULT false,
    "completionDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Plot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Case" (
    "id" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "plotId" TEXT NOT NULL,
    "caseReference" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "reportedDate" TIMESTAMP(3) NOT NULL,
    "severity" "public"."CaseSeverity" NOT NULL DEFAULT 'MEDIUM',
    "status" "public"."CaseStatus" NOT NULL DEFAULT 'NEW',
    "ownerUserId" TEXT,
    "nextActionType" "public"."NextActionType",
    "nextActionDueDate" TIMESTAMP(3),
    "nextActionOwnerUserId" TEXT,
    "targetResponseDate" TIMESTAMP(3),
    "targetResolutionDate" TIMESTAMP(3),
    "firstActionDate" TIMESTAMP(3),
    "lastActivityDate" TIMESTAMP(3),
    "closedDate" TIMESTAMP(3),
    "reopenCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Case_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."CaseStatusHistory" (
    "id" TEXT NOT NULL,
    "caseId" TEXT NOT NULL,
    "fromStatus" "public"."CaseStatus",
    "toStatus" "public"."CaseStatus" NOT NULL,
    "changedById" TEXT,
    "changedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "note" TEXT,

    CONSTRAINT "CaseStatusHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."CaseAssignment" (
    "id" TEXT NOT NULL,
    "caseId" TEXT NOT NULL,
    "assignedUserId" TEXT NOT NULL,
    "assignedById" TEXT,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endedAt" TIMESTAMP(3),

    CONSTRAINT "CaseAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Appointment" (
    "id" TEXT NOT NULL,
    "caseId" TEXT NOT NULL,
    "targetAttendanceDate" TIMESTAMP(3),
    "agreedDate" TIMESTAMP(3),
    "timeWindow" "public"."AppointmentWindow",
    "status" "public"."AppointmentStatus" NOT NULL DEFAULT 'NOT_ARRANGED',
    "attendedFlag" BOOLEAN,
    "accessNotes" TEXT,
    "outcomeNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Appointment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Cost" (
    "id" TEXT NOT NULL,
    "caseId" TEXT NOT NULL,
    "costType" TEXT NOT NULL,
    "estimateOrActual" "public"."CostEntryType" NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "isRecoverable" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Cost_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."CaseEvent" (
    "id" TEXT NOT NULL,
    "caseId" TEXT NOT NULL,
    "eventType" "public"."CaseEventType" NOT NULL,
    "eventAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actorUserId" TEXT,
    "title" TEXT NOT NULL,
    "summary" TEXT,
    "relatedType" "public"."CaseEventRelatedType",
    "relatedId" TEXT,
    "visibleToRole" "public"."UserRole",
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CaseEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."AuditEvent" (
    "id" TEXT NOT NULL,
    "entityType" "public"."AuditEntityType" NOT NULL,
    "entityId" TEXT NOT NULL,
    "eventType" "public"."AuditEventType" NOT NULL,
    "summary" TEXT NOT NULL,
    "performedById" TEXT,
    "performedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "caseId" TEXT,

    CONSTRAINT "AuditEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "public"."User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Site_code_key" ON "public"."Site"("code");

-- CreateIndex
CREATE INDEX "Plot_siteId_idx" ON "public"."Plot"("siteId");

-- CreateIndex
CREATE INDEX "Plot_completedFlag_idx" ON "public"."Plot"("completedFlag");

-- CreateIndex
CREATE UNIQUE INDEX "Plot_siteId_plotNumber_key" ON "public"."Plot"("siteId", "plotNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Case_caseReference_key" ON "public"."Case"("caseReference");

-- CreateIndex
CREATE INDEX "Case_siteId_status_idx" ON "public"."Case"("siteId", "status");

-- CreateIndex
CREATE INDEX "Case_plotId_idx" ON "public"."Case"("plotId");

-- CreateIndex
CREATE INDEX "Case_ownerUserId_status_idx" ON "public"."Case"("ownerUserId", "status");

-- CreateIndex
CREATE INDEX "Case_nextActionDueDate_idx" ON "public"."Case"("nextActionDueDate");

-- CreateIndex
CREATE INDEX "Case_lastActivityDate_idx" ON "public"."Case"("lastActivityDate");

-- CreateIndex
CREATE INDEX "CaseStatusHistory_caseId_changedAt_idx" ON "public"."CaseStatusHistory"("caseId", "changedAt");

-- CreateIndex
CREATE INDEX "CaseAssignment_caseId_assignedAt_idx" ON "public"."CaseAssignment"("caseId", "assignedAt");

-- CreateIndex
CREATE INDEX "CaseAssignment_assignedUserId_endedAt_idx" ON "public"."CaseAssignment"("assignedUserId", "endedAt");

-- CreateIndex
CREATE INDEX "Appointment_caseId_idx" ON "public"."Appointment"("caseId");

-- CreateIndex
CREATE INDEX "Cost_caseId_idx" ON "public"."Cost"("caseId");

-- CreateIndex
CREATE INDEX "CaseEvent_caseId_eventAt_idx" ON "public"."CaseEvent"("caseId", "eventAt");

-- CreateIndex
CREATE INDEX "AuditEvent_entityType_entityId_idx" ON "public"."AuditEvent"("entityType", "entityId");

-- CreateIndex
CREATE INDEX "AuditEvent_caseId_idx" ON "public"."AuditEvent"("caseId");

-- AddForeignKey
ALTER TABLE "public"."Plot" ADD CONSTRAINT "Plot_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "public"."Site"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Case" ADD CONSTRAINT "Case_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "public"."Site"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Case" ADD CONSTRAINT "Case_plotId_fkey" FOREIGN KEY ("plotId") REFERENCES "public"."Plot"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Case" ADD CONSTRAINT "Case_ownerUserId_fkey" FOREIGN KEY ("ownerUserId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Case" ADD CONSTRAINT "Case_nextActionOwnerUserId_fkey" FOREIGN KEY ("nextActionOwnerUserId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CaseStatusHistory" ADD CONSTRAINT "CaseStatusHistory_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "public"."Case"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CaseAssignment" ADD CONSTRAINT "CaseAssignment_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "public"."Case"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Appointment" ADD CONSTRAINT "Appointment_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "public"."Case"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Cost" ADD CONSTRAINT "Cost_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "public"."Case"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CaseEvent" ADD CONSTRAINT "CaseEvent_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "public"."Case"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CaseEvent" ADD CONSTRAINT "CaseEvent_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."AuditEvent" ADD CONSTRAINT "AuditEvent_performedById_fkey" FOREIGN KEY ("performedById") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."AuditEvent" ADD CONSTRAINT "AuditEvent_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "public"."Case"("id") ON DELETE CASCADE ON UPDATE CASCADE;

