import { NextRequest } from "next/server";
import { plotSchema } from "@/features/plots/plot.schemas";
import { editPlot, getPlot } from "@/features/plots/plot.service";
import { fail, ok } from "@/features/shared/api-response";

export async function GET(_: NextRequest, { params }: { params: Promise<{ plotId: string }> }) {
  const { plotId } = await params;
  const plot = await getPlot(plotId);
  if (!plot) {
    return fail(404, "NOT_FOUND", "Plot not found.");
  }
  return ok(plot);
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ plotId: string }> }) {
  const { plotId } = await params;
  const body = plotSchema.partial().parse(await request.json());
  const plot = await editPlot(plotId, body);
  return ok(plot);
}
