import { NextRequest } from "next/server";
import { z } from "zod";
import { editPlot, getPlot } from "@/features/plots/plot.service";
import { fail, ok } from "@/features/shared/api-response";

const plotPlanSchema = z.object({
  planPosX: z.number().min(0).max(100),
  planPosY: z.number().min(0).max(100),
  houseType: z.string().max(120).optional(),
  planStatus: z.enum(["AVAILABLE", "RESERVED_SOLD", "FUTURE_RELEASE", "UNKNOWN"]).optional(),
});

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ plotId: string }> }) {
  const { plotId } = await params;
  const existing = await getPlot(plotId);
  if (!existing) {
    return fail(404, "NOT_FOUND", "Plot not found.");
  }

  const body = plotPlanSchema.parse(await request.json());
  const plot = await editPlot(plotId, body);
  return ok(plot);
}
