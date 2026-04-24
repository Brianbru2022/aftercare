import { NextRequest } from "next/server";
import { getLocalActor } from "@/features/auth/local-actor";
import { updateCaseSchema } from "@/features/cases/case.schemas";
import { getCase, updateCase } from "@/features/cases/case.service";
import { fail, ok } from "@/features/shared/api-response";

export async function GET(_: NextRequest, { params }: { params: Promise<{ caseId: string }> }) {
  const { caseId } = await params;
  const item = await getCase(caseId);
  if (!item) {
    return fail(404, "NOT_FOUND", "Case not found.");
  }
  return ok(item);
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ caseId: string }> }) {
  const actor = await getLocalActor();
  const { caseId } = await params;
  const body = updateCaseSchema.parse(await request.json());
  const item = await updateCase(caseId, body, actor.id);
  if (!item) {
    return fail(404, "NOT_FOUND", "Case not found.");
  }
  return ok(item);
}
