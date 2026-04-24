import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export function listCases(where: Prisma.CaseWhereInput = {}) {
  return prisma.case.findMany({
    where,
    orderBy: [{ lastActivityDate: "desc" }, { createdAt: "desc" }],
    include: {
      site: true,
      plot: true,
      ownerUser: true,
      nextActionOwnerUser: true,
    },
  });
}

export function getCaseById(id: string) {
  return prisma.case.findUnique({
    where: { id },
    include: {
      site: true,
      plot: true,
      ownerUser: true,
      nextActionOwnerUser: true,
      statusHistory: { orderBy: { changedAt: "desc" } },
      assignments: { orderBy: { assignedAt: "desc" } },
      appointments: { orderBy: { createdAt: "desc" } },
      communications: { orderBy: { interactionAt: "desc" }, include: { staffUser: true } },
      documents: { orderBy: { uploadedAt: "desc" }, include: { uploadedBy: true } },
    },
  });
}

export function getTimeline(caseId: string) {
  return prisma.caseEvent.findMany({
    where: { caseId },
    orderBy: [{ eventAt: "desc" }, { createdAt: "desc" }],
    include: { actorUser: true },
  });
}

export async function createCaseWithEvents(input: {
  siteId: string;
  plotId: string;
  caseReference: string;
  title: string;
  description: string;
  severity: Prisma.CaseCreateInput["severity"];
  status: NonNullable<Prisma.CaseCreateInput["status"]>;
  ownerUserId?: string;
  reportedDate?: Date;
  clientName?: string;
  clientEmail?: string;
  clientPhone?: string;
  movedInDate?: Date;
  actorUserId: string;
}) {
  const now = new Date();
  return prisma.$transaction(async (tx) => {
    if (input.clientName || input.clientEmail || input.clientPhone || input.movedInDate) {
      await tx.plot.update({
        where: { id: input.plotId },
        data: {
          clientName: input.clientName ?? null,
          clientEmail: input.clientEmail ?? null,
          clientPhone: input.clientPhone ?? null,
          movedInDate: input.movedInDate ?? null,
        },
      });
    }

    const record = await tx.case.create({
      data: {
        site: { connect: { id: input.siteId } },
        plot: { connect: { id: input.plotId } },
        caseReference: input.caseReference,
        title: input.title,
        description: input.description,
        reportedDate: input.reportedDate ?? now,
        severity: input.severity,
        status: input.status,
        ownerUser: input.ownerUserId ? { connect: { id: input.ownerUserId } } : undefined,
        firstActionDate: input.ownerUserId ? now : undefined,
        lastActivityDate: now,
      },
      include: {
        site: true,
        plot: true,
        ownerUser: true,
        nextActionOwnerUser: true,
      },
    });

    const statusHistory = await tx.caseStatusHistory.create({
      data: {
        caseId: record.id,
        toStatus: input.status,
        changedById: input.actorUserId,
      },
    });

    await tx.caseEvent.create({
      data: {
        caseId: record.id,
        eventType: "CASE_CREATED",
        actorUserId: input.actorUserId,
        title: "Case created",
        summary: `Case ${record.caseReference} was created.`,
      },
    });

    await tx.caseEvent.create({
      data: {
        caseId: record.id,
        eventType: "STATUS_CHANGED",
        actorUserId: input.actorUserId,
        title: `Status set to ${input.status}`,
        relatedType: "STATUS_HISTORY",
        relatedId: statusHistory.id,
      },
    });

    if (input.ownerUserId) {
      const assignment = await tx.caseAssignment.create({
        data: {
          caseId: record.id,
          assignedUserId: input.ownerUserId,
          assignedById: input.actorUserId,
        },
      });

      await tx.caseEvent.create({
        data: {
          caseId: record.id,
          eventType: "OWNER_ASSIGNED",
          actorUserId: input.actorUserId,
          title: "Owner assigned",
          summary: "Case owner was set during creation.",
          relatedType: "ASSIGNMENT",
          relatedId: assignment.id,
        },
      });
    }

    await tx.auditEvent.create({
      data: {
        entityType: "CASE",
        entityId: record.id,
        eventType: "CREATED",
        summary: `Created case ${record.caseReference}`,
        performedById: input.actorUserId,
        caseId: record.id,
      },
    });

    return record;
  });
}

export async function updateCaseRecord(caseId: string, input: Prisma.CaseUpdateInput, actorUserId: string) {
  const existing = await prisma.case.findUnique({ where: { id: caseId } });
  if (!existing) {
    return null;
  }

  const now = new Date();
  return prisma.$transaction(async (tx) => {
    const updated = await tx.case.update({
      where: { id: caseId },
      data: {
        ...input,
        lastActivityDate: now,
        firstActionDate: existing.firstActionDate ?? now,
      },
      include: {
        site: true,
        plot: true,
        ownerUser: true,
        nextActionOwnerUser: true,
      },
    });

    if (input.status && input.status !== existing.status) {
      const statusHistory = await tx.caseStatusHistory.create({
        data: {
          caseId,
          fromStatus: existing.status,
          toStatus: input.status as never,
          changedById: actorUserId,
        },
      });

      await tx.caseEvent.create({
        data: {
          caseId,
          eventType: "STATUS_CHANGED",
          actorUserId,
          title: `Status changed to ${input.status}`,
          relatedType: "STATUS_HISTORY",
          relatedId: statusHistory.id,
        },
      });

      await tx.auditEvent.create({
        data: {
          entityType: "CASE",
          entityId: caseId,
          eventType: "STATUS_CHANGED",
          summary: `Status changed to ${input.status}`,
          performedById: actorUserId,
          caseId,
        },
      });
    }

    if (typeof input.ownerUser === "object") {
      await tx.caseAssignment.updateMany({
        where: { caseId, endedAt: null },
        data: { endedAt: now },
      });

      const ownerId = "connect" in input.ownerUser ? input.ownerUser.connect?.id : undefined;
      if (ownerId) {
        const assignment = await tx.caseAssignment.create({
          data: {
            caseId,
            assignedUserId: ownerId,
            assignedById: actorUserId,
          },
        });

        await tx.caseEvent.create({
          data: {
            caseId,
            eventType: "OWNER_ASSIGNED",
            actorUserId,
            title: "Owner updated",
            relatedType: "ASSIGNMENT",
            relatedId: assignment.id,
          },
        });
      }
    }

    await tx.caseEvent.create({
      data: {
        caseId,
        eventType: "CASE_UPDATED",
        actorUserId,
        title: "Case updated",
      },
    });

    return updated;
  });
}

export async function addCommunication(input: {
  caseId: string;
  plotId: string;
  interactionType: Prisma.CommunicationCreateInput["interactionType"];
  direction: Prisma.CommunicationCreateInput["direction"];
  summary: string;
  detailNotes: string;
  followUpRequired: boolean;
  followUpDate?: Date;
  tone: Prisma.CommunicationCreateInput["tone"];
  actorUserId: string;
}) {
  const now = new Date();
  return prisma.$transaction(async (tx) => {
    const communication = await tx.communication.create({
      data: {
        case: { connect: { id: input.caseId } },
        plot: { connect: { id: input.plotId } },
        interactionType: input.interactionType,
        direction: input.direction,
        summary: input.summary,
        detailNotes: input.detailNotes,
        followUpRequired: input.followUpRequired,
        followUpDate: input.followUpDate,
        tone: input.tone,
        staffUser: { connect: { id: input.actorUserId } },
      },
      include: { staffUser: true },
    });

    await tx.case.update({
      where: { id: input.caseId },
      data: { lastActivityDate: now, firstActionDate: now },
    });

    await tx.caseEvent.create({
      data: {
        caseId: input.caseId,
        eventType: "COMMUNICATION_ADDED",
        actorUserId: input.actorUserId,
        title: "Communication logged",
        summary: input.summary,
        relatedType: "COMMUNICATION",
        relatedId: communication.id,
      },
    });

    await tx.auditEvent.create({
      data: {
        entityType: "CASE",
        entityId: input.caseId,
        eventType: "COMMUNICATION_ADDED",
        summary: "Communication logged",
        performedById: input.actorUserId,
        caseId: input.caseId,
      },
    });

    return communication;
  });
}

export async function addAppointment(input: {
  caseId: string;
  targetAttendanceDate?: Date;
  agreedDate?: Date;
  timeWindow?: Prisma.AppointmentCreateInput["timeWindow"];
  status: Prisma.AppointmentCreateInput["status"];
  attendedFlag?: boolean;
  accessNotes?: string;
  outcomeNotes?: string;
  actorUserId: string;
}) {
  const now = new Date();
  return prisma.$transaction(async (tx) => {
    const appointment = await tx.appointment.create({
      data: {
        case: { connect: { id: input.caseId } },
        targetAttendanceDate: input.targetAttendanceDate,
        agreedDate: input.agreedDate,
        timeWindow: input.timeWindow,
        status: input.status,
        attendedFlag: input.attendedFlag,
        accessNotes: input.accessNotes,
        outcomeNotes: input.outcomeNotes,
      },
    });

    await tx.case.update({
      where: { id: input.caseId },
      data: { lastActivityDate: now, firstActionDate: now },
    });

    await tx.caseEvent.create({
      data: {
        caseId: input.caseId,
        eventType: "APPOINTMENT_ADDED",
        actorUserId: input.actorUserId,
        title: "Appointment logged",
        summary: input.status,
        relatedType: "APPOINTMENT",
        relatedId: appointment.id,
      },
    });

    await tx.auditEvent.create({
      data: {
        entityType: "CASE",
        entityId: input.caseId,
        eventType: "APPOINTMENT_ADDED",
        summary: "Appointment logged",
        performedById: input.actorUserId,
        caseId: input.caseId,
      },
    });

    return appointment;
  });
}

export async function addDocument(input: {
  caseId: string;
  plotId: string;
  fileName: string;
  storagePath: string;
  fileSize: number;
  mimeType: string;
  documentType: Prisma.DocumentCreateInput["documentType"];
  actorUserId: string;
}) {
  const now = new Date();
  return prisma.$transaction(async (tx) => {
    const document = await tx.document.create({
      data: {
        case: { connect: { id: input.caseId } },
        plot: { connect: { id: input.plotId } },
        fileName: input.fileName,
        storagePath: input.storagePath,
        fileSize: input.fileSize,
        mimeType: input.mimeType,
        documentType: input.documentType,
        uploadedBy: { connect: { id: input.actorUserId } },
      },
      include: { uploadedBy: true },
    });

    await tx.case.update({
      where: { id: input.caseId },
      data: { lastActivityDate: now, firstActionDate: now },
    });

    await tx.caseEvent.create({
      data: {
        caseId: input.caseId,
        eventType: "DOCUMENT_ADDED",
        actorUserId: input.actorUserId,
        title: "Document uploaded",
        summary: input.fileName,
        relatedId: document.id,
      },
    });

    await tx.auditEvent.create({
      data: {
        entityType: "CASE",
        entityId: input.caseId,
        eventType: "DOCUMENT_ADDED",
        summary: `Uploaded ${input.fileName}`,
        performedById: input.actorUserId,
        caseId: input.caseId,
      },
    });

    return document;
  });
}
