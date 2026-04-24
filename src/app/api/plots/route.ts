import { NextRequest } from "next/server";
import { plotSchema } from "@/features/plots/plot.schemas";
import { addPlot, getPlots } from "@/features/plots/plot.service";
import { ok } from "@/features/shared/api-response";

export async function GET(request: NextRequest) {
  return ok(
    await getPlots({
      search: request.nextUrl.searchParams.get("search") ?? undefined,
      siteId: request.nextUrl.searchParams.get("siteId") ?? undefined,
      completedFlag: request.nextUrl.searchParams.get("completedFlag") ?? undefined,
    }),
  );
}

export async function POST(request: NextRequest) {
  const body = plotSchema.parse(await request.json());
  return ok(await addPlot(body), { status: 201 });
}
