import { CommunicationDirection, CommunicationTone, CommunicationType } from "@prisma/client";
import { z } from "zod";

export const createCommunicationSchema = z.object({
  interactionType: z.nativeEnum(CommunicationType),
  direction: z.nativeEnum(CommunicationDirection),
  summary: z.string().min(3),
  detailNotes: z.string().min(3),
  followUpRequired: z.coerce.boolean().default(false),
  followUpDate: z.string().optional(),
  tone: z.nativeEnum(CommunicationTone),
});
