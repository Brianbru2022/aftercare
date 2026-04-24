import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";

function isOpenStatus(status: string) {
  return status !== "CLOSED" && status !== "COMPLETED";
}

function isOverdue(nextActionDueDate?: Date | null) {
  if (!nextActionDueDate) {
    return false;
  }

  return nextActionDueDate.getTime() < new Date().getTime();
}

export default async function DefectsPage() {
  const [sites, cases] = await Promise.all([
    prisma.site.findMany({
      orderBy: [{ region: "asc" }, { name: "asc" }],
      include: {
        _count: { select: { cases: true, plots: true } },
      },
    }),
    prisma.case.findMany({
      select: {
        id: true,
        siteId: true,
        status: true,
        severity: true,
        nextActionDueDate: true,
      },
    }),
  ]);

  const openCases = cases.filter((item) => isOpenStatus(item.status));
  const urgentCases = openCases.filter((item) => item.severity === "URGENT");
  const overdueCases = openCases.filter((item) => isOverdue(item.nextActionDueDate));
  const reopenedCases = openCases.filter((item) => item.status === "REOPENED");
  const activeSites = new Set(openCases.map((item) => item.siteId)).size;

  const siteRows = sites.map((site) => {
    const siteCases = cases.filter((item) => item.siteId === site.id);
    const siteOpenCases = siteCases.filter((item) => isOpenStatus(item.status));
    const siteUrgentCases = siteOpenCases.filter((item) => item.severity === "URGENT").length;
    const siteOverdueCases = siteOpenCases.filter((item) => isOverdue(item.nextActionDueDate)).length;

    return {
      id: site.id,
      name: site.name,
      region: site.region ?? "Unassigned region",
      status: site.status,
      plots: Math.max(site._count.plots - 1, 0),
      openCases: siteOpenCases.length,
      urgentCases: siteUrgentCases,
      overdueCases: siteOverdueCases,
      totalCases: site._count.cases,
    };
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Home"
        description="Portfolio-wide defect status across all developments."
        actions={
          <div className="flex gap-3">
            <Link href="/sites/new">
              <Button variant="secondary">New site setup</Button>
            </Link>
            <Link href="/cases/new">
              <Button>New defect</Button>
            </Link>
          </div>
        }
      />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-5">
        <Card>
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">Open defects</p>
          <p className="mt-2 text-3xl font-semibold">{openCases.length}</p>
        </Card>
        <Card>
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">Urgent</p>
          <p className="mt-2 text-3xl font-semibold">{urgentCases.length}</p>
        </Card>
        <Card>
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">Overdue actions</p>
          <p className="mt-2 text-3xl font-semibold">{overdueCases.length}</p>
        </Card>
        <Card>
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">Reopened</p>
          <p className="mt-2 text-3xl font-semibold">{reopenedCases.length}</p>
        </Card>
        <Card>
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">Sites with open defects</p>
          <p className="mt-2 text-3xl font-semibold">{activeSites}</p>
        </Card>
      </div>

      <Card>
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">Development status</p>
            <h2 className="mt-1 text-xl font-semibold tracking-[-0.03em]">Defect overview by development</h2>
          </div>
          <Link href="/cases">
            <Button variant="secondary">Open developments</Button>
          </Link>
        </div>

        <div className="mt-5 overflow-hidden rounded-[8px] border border-[var(--border)]">
          <table className="min-w-full border-collapse text-sm">
            <thead className="bg-[var(--muted)] text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">
              <tr>
                <th className="border-b border-[var(--border)] px-4 py-3">Development</th>
                <th className="border-b border-[var(--border)] px-4 py-3">Council area</th>
                <th className="border-b border-[var(--border)] px-4 py-3">Plots</th>
                <th className="border-b border-[var(--border)] px-4 py-3">Open</th>
                <th className="border-b border-[var(--border)] px-4 py-3">Urgent</th>
                <th className="border-b border-[var(--border)] px-4 py-3">Overdue</th>
                <th className="border-b border-[var(--border)] px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white">
              {siteRows.map((site) => (
                <tr key={site.id} className="border-b border-[var(--border)] last:border-b-0">
                  <td className="px-4 py-3 font-medium">{site.name}</td>
                  <td className="px-4 py-3 text-[var(--muted-foreground)]">{site.region}</td>
                  <td className="px-4 py-3">{site.plots}</td>
                  <td className="px-4 py-3">{site.openCases}</td>
                  <td className="px-4 py-3">{site.urgentCases}</td>
                  <td className="px-4 py-3">{site.overdueCases}</td>
                  <td className="px-4 py-3">
                    <Link href={`/sites/${site.id}`}>
                      <Button variant="secondary" className="h-8 px-3 text-xs">
                        Open
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
