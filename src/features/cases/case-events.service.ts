import * as repo from "@/features/cases/case.repository";

export async function getCaseTimeline(caseId: string) {
  return repo.getTimeline(caseId);
}
