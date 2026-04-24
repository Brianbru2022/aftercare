import { z } from "zod";

export const tradeSchema = z.object({
  name: z.string().min(2),
  activeFlag: z.coerce.boolean().default(true),
});
