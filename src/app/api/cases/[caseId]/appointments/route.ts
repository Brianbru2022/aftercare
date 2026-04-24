import { NextRequest } from "next/server";
import { getLocalActor } from "@/features/auth/local-actor";
import { createAppointmentSchema } from "@/features/cases/appointment.schemas";
import { createAppointment } from "@/features/cases/case.service";
import { ok } from "@/features/shared/api-response";

export async function POST(request: NextRequest, { params }: { params: Promise<{ caseId: string }> }) {
  const actor = await getLocalActor();
  const { caseId } = await params;
  const body = createAppointmentSchema.parse(await request.json());
  return ok(await createAppointment(caseId, { ...body, actorUserId: actor.id }), { status: 201 });
}
