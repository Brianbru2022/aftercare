import { z } from "zod";

export const contractorSchema = z.object({
  siteId: z.string().optional().transform((value) => value || undefined),
  tradeId: z.string().min(1),
  name: z.string().min(2),
  contactName: z.string().min(2),
  contactPhone: z.string().min(5),
  contactEmail: z.email(),
  isMainContractor: z.coerce.boolean().default(false),
  activeFlag: z.coerce.boolean().default(true),
});
