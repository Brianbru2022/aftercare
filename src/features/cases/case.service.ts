import { prisma } from "@/lib/prisma";
import * as repo from "@/features/cases/case.repository";
import { AppError } from "@/features/shared/errors";

export async function getCases(input: {
  search?: string;
  siteId?: string;
  plotId?: string;
  status?: string;
  ownerUserId?: string;
}) {
  return repo.listCases({
    ...(input.siteId ? { siteId: input.siteId } : {}),
    ...(input.plotId ? { plotId: input.plotId } : {}),
    ...(input.status ? { status: input.status as never } : {}),
    ...(input.ownerUserId ? { ownerUserId: input.ownerUserId } : {}),
    ...(input.search
      ? {
          OR: [
            { caseReference: { contains: input.search, mode: "insensitive" } },
            { title: { contains: input.search, mode: "insensitive" } },
            { plot: { plotNumber: { contains: input.search, mode: "insensitive" } } },
          ],
        }
      : {}),
  });
}

export async function getCase(id: string) {
  return repo.getCaseById(id);
}

async function generateCaseReference(siteId: string) {
  const site = await prisma.site.findUnique({ where: { id: siteId } });
  const prefix = site?.code ?? "CASE";
  const total = await prisma.case.count({ where: { siteId } });
  return `${prefix}-${String(total + 1).padStart(5, "0")}`;
}

export async function createCase(input: {
  plotId: string;
  title: string;
  description: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  status: "NEW" | "TRIAGE" | "IN_PROGRESS" | "AWAITING_CONTRACTOR" | "AWAITING_CUSTOMER" | "COMPLETED" | "CLOSED" | "REOPENED";
  ownerUserId?: string;
  reportedDate?: string;
  clientName?: string;
  clientEmail?: string;
  clientPhone?: string;
  movedInDate?: string;
  actorUserId: string;
}) {
  const plot = await prisma.plot.findUnique({ where: { id: input.plotId } });
  if (!plot) {
    throw new AppError(404, "PLOT_NOT_FOUND", "Plot not found.");
  }

  const existingCaseCount = await prisma.case.count({ where: { plotId: input.plotId } });
  const isFirstDefectForPlot = !plot.isGeneralSitePlot && existingCaseCount === 0;

  if (isFirstDefectForPlot) {
    if (!input.clientName?.trim() || !input.clientEmail?.trim() || !input.clientPhone?.trim() || !input.movedInDate) {
      throw new AppError(400, "CLIENT_DETAILS_REQUIRED", "First defect for a plot requires client name, email, phone number, and move-in date.");
    }
  }

  const caseReference = await generateCaseReference(plot.siteId);
  return repo.createCaseWithEvents({
    siteId: plot.siteId,
    plotId: input.plotId,
    caseReference,
    title: input.title,
    description: input.description,
    severity: input.severity,
    status: input.status,
    ownerUserId: input.ownerUserId,
    reportedDate: input.reportedDate ? new Date(input.reportedDate) : undefined,
    clientName: isFirstDefectForPlot ? input.clientName?.trim() : undefined,
    clientEmail: isFirstDefectForPlot ? input.clientEmail?.trim() : undefined,
    clientPhone: isFirstDefectForPlot ? input.clientPhone?.trim() : undefined,
    movedInDate: isFirstDefectForPlot && input.movedInDate ? new Date(input.movedInDate) : undefined,
    actorUserId: input.actorUserId,
  });
}

export async function updateCase(
  caseId: string,
  input: {
    title?: string;
    description?: string;
    severity?: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
    status?: string;
    ownerUserId?: string | null;
    reportedDate?: string;
  },
  actorUserId: string,
) {
  return repo.updateCaseRecord(
    caseId,
    {
      ...(input.title ? { title: input.title } : {}),
      ...(input.description ? { description: input.description } : {}),
      ...(input.severity ? { severity: input.severity as never } : {}),
      ...(input.status ? { status: input.status as never } : {}),
      ...(input.ownerUserId !== undefined
        ? { ownerUser: input.ownerUserId ? { connect: { id: input.ownerUserId } } : { disconnect: true } }
        : {}),
      ...(input.reportedDate !== undefined ? { reportedDate: new Date(input.reportedDate) } : {}),
    },
    actorUserId,
  );
}

export async function createCommunication(
  caseId: string,
  input: {
    interactionType: "PHONE" | "EMAIL_INCOMING" | "EMAIL_OUTGOING" | "VISIT" | "LETTER";
    direction: "INCOMING" | "OUTGOING";
    summary: string;
    detailNotes: string;
    followUpRequired: boolean;
    followUpDate?: string;
    tone: "COMPLAINT" | "NEUTRAL" | "POSITIVE";
    actorUserId: string;
  },
) {
  const existing = await prisma.case.findUnique({ where: { id: caseId }, select: { plotId: true } });
  if (!existing) {
    throw new AppError(404, "CASE_NOT_FOUND", "Case not found.");
  }

  return repo.addCommunication({
    caseId,
    plotId: existing.plotId,
    interactionType: input.interactionType,
    direction: input.direction,
    summary: input.summary,
    detailNotes: input.detailNotes,
    followUpRequired: input.followUpRequired,
    followUpDate: input.followUpDate ? new Date(input.followUpDate) : undefined,
    tone: input.tone,
    actorUserId: input.actorUserId,
  });
}

export async function createAppointment(
  caseId: string,
  input: {
    targetAttendanceDate?: string;
    agreedDate?: string;
    timeWindow?: "AM" | "PM" | "ALL_DAY";
    status: "NOT_ARRANGED" | "REQUESTED" | "CONFIRMED" | "MISSED" | "COMPLETED" | "RESCHEDULED";
    attendedFlag?: boolean;
    accessNotes?: string;
    outcomeNotes?: string;
    actorUserId: string;
  },
) {
  const existing = await prisma.case.findUnique({ where: { id: caseId }, select: { id: true } });
  if (!existing) {
    throw new AppError(404, "CASE_NOT_FOUND", "Case not found.");
  }

  return repo.addAppointment({
    caseId,
    targetAttendanceDate: input.targetAttendanceDate ? new Date(input.targetAttendanceDate) : undefined,
    agreedDate: input.agreedDate ? new Date(input.agreedDate) : undefined,
    timeWindow: input.timeWindow,
    status: input.status,
    attendedFlag: input.attendedFlag,
    accessNotes: input.accessNotes,
    outcomeNotes: input.outcomeNotes,
    actorUserId: input.actorUserId,
  });
}

export async function createDocument(
  caseId: string,
  input: {
    fileName: string;
    storagePath: string;
    fileSize: number;
    mimeType: string;
    documentType: "PHOTO" | "DOCUMENT";
    actorUserId: string;
  },
) {
  const existing = await prisma.case.findUnique({ where: { id: caseId }, select: { plotId: true } });
  if (!existing) {
    throw new AppError(404, "CASE_NOT_FOUND", "Case not found.");
  }

  return repo.addDocument({
    caseId,
    plotId: existing.plotId,
    ...input,
  });
}
