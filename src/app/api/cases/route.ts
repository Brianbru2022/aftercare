import { NextRequest } from "next/server";
import { getLocalActor } from "@/features/auth/local-actor";
import { createCaseSchema } from "@/features/cases/case.schemas";
import { createCase, getCases } from "@/features/cases/case.service";
import { ok } from "@/features/shared/api-response";

export async function GET(request: NextRequest) {
  return ok(
    await getCases({
      search: request.nextUrl.searchParams.get("search") ?? undefined,
      siteId: request.nextUrl.searchParams.get("siteId") ?? undefined,
      plotId: request.nextUrl.searchParams.get("plotId") ?? undefined,
      status: request.nextUrl.searchParams.get("status") ?? undefined,
      ownerUserId: request.nextUrl.searchParams.get("ownerUserId") ?? undefined,
    }),
  );
}

export async function POST(request: NextRequest) {
  const actor = await getLocalActor();
  const body = createCaseSchema.parse(await request.json());
  const item = await createCase({ ...body, actorUserId: actor.id });
  return ok(item, { status: 201 });
}
