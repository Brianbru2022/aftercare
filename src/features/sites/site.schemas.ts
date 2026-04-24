import { SiteStatus } from "@prisma/client";
import { z } from "zod";
import { SCOTTISH_COUNCIL_REGIONS } from "@/features/sites/scottish-regions";

export const siteSchema = z.object({
  name: z.string().min(2),
  code: z.string().trim().optional().transform((value) => value || undefined),
  region: z.string().trim().optional().transform((value) => value || undefined),
  status: z.nativeEnum(SiteStatus).default(SiteStatus.ACTIVE),
});

export const siteSetupSchema = z
  .object({
    name: z.string().min(2),
    region: z.enum(SCOTTISH_COUNCIL_REGIONS),
    plotSource: z.enum(["MANUAL", "AI_PLAN"]).default("MANUAL"),
    generationGroups: z
      .array(
        z.object({
          formatExample: z.string().trim().min(1).max(20),
          quantity: z.coerce.number().int().min(1).max(500),
        }),
      )
      .max(20)
      .default([]),
  })
  .superRefine((value, ctx) => {
    if (value.plotSource === "MANUAL" && value.generationGroups.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["generationGroups"],
        message: "Add at least one plot batch when you are not providing a site plan.",
      });
    }

    const totalPlots = value.generationGroups.reduce((sum, group) => sum + group.quantity, 0);
    if (totalPlots > 500) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["generationGroups"],
        message: "The combined plot total cannot exceed 500.",
      });
    }
  });
