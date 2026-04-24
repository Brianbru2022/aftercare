import { NextRequest } from "next/server";
import { z } from "zod";
import { fail, ok } from "@/features/shared/api-response";
import { siteMapSceneSchema } from "@/features/sites/site-map-scene";
import { prisma } from "@/lib/prisma";

const applyPlanSchema = z.object({
  plots: z.array(
    z.object({
      id: z.string().min(1),
      planPosX: z.number().min(0).max(100),
      planPosY: z.number().min(0).max(100),
      houseType: z.string().nullable().optional(),
      planStatus: z.enum(["AVAILABLE", "RESERVED_SOLD", "FUTURE_RELEASE", "UNKNOWN"]).optional(),
    }),
  ),
  scene: siteMapSceneSchema.optional(),
});

export async function POST(request: NextRequest, { params }: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await params;
  const body = applyPlanSchema.parse(await request.json());
  const existing = await prisma.site.findUnique({ where: { id: siteId }, select: { id: true } });

  if (!existing) {
    return fail(404, "NOT_FOUND", "Site not found.");
  }

  await prisma.$transaction(
    body.plots.map((plot) =>
      prisma.plot.update({
        where: { id: plot.id },
        data: {
          planPosX: plot.planPosX,
          planPosY: plot.planPosY,
          houseType: plot.houseType || null,
          ...(plot.planStatus ? { planStatus: plot.planStatus } : {}),
        },
      }),
    ),
  );

  if (body.scene) {
    await prisma.site.update({
      where: { id: siteId },
      data: {
        siteMapScene: body.scene,
        siteMapSceneVersion: { increment: 1 },
      },
    });
  }

  return ok({ updated: body.plots.length });
}
