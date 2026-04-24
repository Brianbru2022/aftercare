import { NextRequest } from "next/server";
import { getCaseTimeline } from "@/features/cases/case-events.service";
import { ok } from "@/features/shared/api-response";

export async function GET(_: NextRequest, { params }: { params: Promise<{ caseId: string }> }) {
  const { caseId } = await params;
  return ok(await getCaseTimeline(caseId));
}
