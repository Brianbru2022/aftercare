import { PlotStatus } from "@prisma/client";
import { z } from "zod";

export const plotSchema = z.object({
  siteId: z.string().min(1),
  plotNumber: z.string().min(1),
  isGeneralSitePlot: z.coerce.boolean().optional(),
  planPosX: z.coerce.number().min(0).max(100).optional(),
  planPosY: z.coerce.number().min(0).max(100).optional(),
  houseType: z.string().optional(),
  clientName: z.string().optional(),
  clientEmail: z.string().email().optional().or(z.literal("")),
  clientPhone: z.string().optional(),
  movedInDate: z.string().optional(),
  addressLine1: z.string().min(3),
  addressLine2: z.string().optional(),
  town: z.string().optional(),
  postcode: z.string().optional(),
  propertyType: z.string().optional(),
  bedrooms: z.coerce.number().int().min(0).optional(),
  legalCompletionDate: z.string().optional(),
  handoverDate: z.string().optional(),
  plotStatus: z.nativeEnum(PlotStatus).default(PlotStatus.ACTIVE),
  completedFlag: z.coerce.boolean().default(false),
  completionDate: z.string().optional(),
});
