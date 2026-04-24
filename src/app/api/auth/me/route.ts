import { getLocalActor } from "@/features/auth/local-actor";
import { ok } from "@/features/shared/api-response";

export async function GET() {
  const actor = await getLocalActor();
  return ok(actor);
}
