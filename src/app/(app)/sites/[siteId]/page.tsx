import Link from "next/link";
import { notFound } from "next/navigation";
import { WorkSummaryCards } from "@/components/dashboard/work-summary-cards";
import { PageHeader } from "@/components/layout/page-header";
import { SitePlotsTable } from "@/components/sites/site-plots-table";
import { SitePlotWorkspace } from "@/components/sites/site-plot-workspace";
import { Button } from "@/components/ui/button";
import { getLocalActor } from "@/features/auth/local-actor";
import { getSite } from "@/features/sites/site.service";
import { isPast, isToday } from "@/lib/dates";
import { prisma } from "@/lib/prisma";

export default async function SiteDetailPage({
  params,
}: {
  params: Promise<{ siteId: string }>;
}) {
  const { siteId } = await params;
  const [site, actor] = await Promise.all([getSite(siteId), getLocalActor()]);

  if (!site) {
    notFound();
  }

  const regionName = site.region ?? "Unassigned region";
  const myWorkCases = await prisma.case.findMany({
    where: { siteId: site.id, ownerUserId: actor.id, status: { not: "CLOSED" } },
    select: { nextActionDueDate: true },
  });
  const assignedOpenCases = myWorkCases.length;
  const overdueActions = myWorkCases.filter((item) => item.nextActionDueDate && isPast(item.nextActionDueDate) && !isToday(item.nextActionDueDate)).length;
  const dueToday = myWorkCases.filter((item) => item.nextActionDueDate && isToday(item.nextActionDueDate)).length;

  const plotsForWorkspace = site.plots
    .slice()
    .sort((left, right) => {
      if (left.isGeneralSitePlot && !right.isGeneralSitePlot) {
        return -1;
      }
      if (!left.isGeneralSitePlot && right.isGeneralSitePlot) {
        return 1;
      }
      return left.plotNumber.localeCompare(right.plotNumber, undefined, { numeric: true, sensitivity: "base" });
    })
    .map((plot) => ({
      id: plot.id,
      plotNumber: plot.plotNumber,
      isGeneralSitePlot: plot.isGeneralSitePlot,
      addressLine1: plot.addressLine1,
      houseType: plot.houseType,
      planStatus: plot.planStatus,
      planPosX: plot.planPosX,
      planPosY: plot.planPosY,
      _count: plot._count,
      cases: plot.cases.map((item) => ({
        id: item.id,
        caseReference: item.caseReference,
        title: item.title,
        status: item.status,
        severity: item.severity,
        nextActionDueDate: item.nextActionDueDate,
        lastActivityDate: item.lastActivityDate,
        ownerUser: item.ownerUser ? { name: item.ownerUser.name } : null,
      })),
    }));

  return (
    <div className="space-y-6">
      <PageHeader
        title={site.name}
        description={`${regionName} - ${site.status}`}
        actions={
          <div className="flex gap-3">
            <Link href={`/defects?region=${encodeURIComponent(regionName)}`}>
              <Button variant="ghost">Back to defects</Button>
            </Link>
            <Link href={`/sites/${site.id}/edit`}>
              <Button variant="secondary">Edit site</Button>
            </Link>
          </div>
        }
      />

      <WorkSummaryCards assignedOpenCases={assignedOpenCases} overdueActions={overdueActions} dueToday={dueToday} />

      <SitePlotWorkspace siteId={site.id} plots={plotsForWorkspace} />
      <SitePlotsTable siteId={site.id} plots={plotsForWorkspace} />
    </div>
  );
}
