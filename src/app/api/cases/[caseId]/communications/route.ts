import { NextRequest } from "next/server";
import { getLocalActor } from "@/features/auth/local-actor";
import { createCommunicationSchema } from "@/features/cases/communication.schemas";
import { createCommunication } from "@/features/cases/case.service";
import { ok } from "@/features/shared/api-response";

export async function POST(request: NextRequest, { params }: { params: Promise<{ caseId: string }> }) {
  const actor = await getLocalActor();
  const { caseId } = await params;
  const body = createCommunicationSchema.parse(await request.json());
  return ok(await createCommunication(caseId, { ...body, actorUserId: actor.id }), { status: 201 });
}
