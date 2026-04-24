import { CaseSeverity, CaseStatus } from "@prisma/client";
import { z } from "zod";

export const createCaseSchema = z.object({
  plotId: z.string().min(1),
  title: z.string().min(3),
  description: z.string().min(5),
  severity: z.nativeEnum(CaseSeverity).default(CaseSeverity.MEDIUM),
  status: z.nativeEnum(CaseStatus).default(CaseStatus.NEW),
  ownerUserId: z.string().optional(),
  reportedDate: z.string().optional(),
  clientName: z.string().optional(),
  clientEmail: z.string().email().optional().or(z.literal("")),
  clientPhone: z.string().optional(),
  movedInDate: z.string().optional(),
});

export const updateCaseSchema = z.object({
  title: z.string().min(3).optional(),
  description: z.string().min(5).optional(),
  severity: z.nativeEnum(CaseSeverity).optional(),
  status: z.nativeEnum(CaseStatus).optional(),
  ownerUserId: z.string().nullable().optional(),
  reportedDate: z.string().optional(),
});
