import { AppointmentStatus, AppointmentWindow } from "@prisma/client";
import { z } from "zod";

export const createAppointmentSchema = z.object({
  targetAttendanceDate: z.string().optional(),
  agreedDate: z.string().optional(),
  timeWindow: z.nativeEnum(AppointmentWindow).optional(),
  status: z.nativeEnum(AppointmentStatus).default(AppointmentStatus.NOT_ARRANGED),
  attendedFlag: z.coerce.boolean().optional(),
  accessNotes: z.string().optional(),
  outcomeNotes: z.string().optional(),
});
