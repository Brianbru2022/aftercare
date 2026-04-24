import { WorkSummaryCards } from "@/components/dashboard/work-summary-cards";
import { getLocalActor } from "@/features/auth/local-actor";
import { prisma } from "@/lib/prisma";
import { isPast, isToday } from "@/lib/dates";

export default async function MyWorkPage() {
  const actor = await getLocalActor();
  const cases = await prisma.case.findMany({
    where: { ownerUserId: actor.id, status: { not: "CLOSED" } },
    select: { nextActionDueDate: true },
  });

  const assignedOpenCases = cases.length;
  const overdueActions = cases.filter((item) => item.nextActionDueDate && isPast(item.nextActionDueDate) && !isToday(item.nextActionDueDate)).length;
  const dueToday = cases.filter((item) => item.nextActionDueDate && isToday(item.nextActionDueDate)).length;

  return (
    <div>
      <h1 className="mb-6 text-3xl font-semibold">My Work</h1>
      <WorkSummaryCards assignedOpenCases={assignedOpenCases} overdueActions={overdueActions} dueToday={dueToday} />
    </div>
  );
}
