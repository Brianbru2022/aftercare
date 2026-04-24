import Link from "next/link";
import { TaskFilters } from "@/components/cases/task-filters";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

function severityWeight(value: string) {
  switch (value) {
    case "URGENT":
      return 4;
    case "HIGH":
      return 3;
    case "MEDIUM":
      return 2;
    default:
      return 1;
  }
}

export default async function ContractorsPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const selectedRegion = typeof params?.region === "string" ? params.region : "";
  const selectedOwner = typeof params?.ownerUserId === "string" ? params.ownerUserId : "";
  const sort = typeof params?.sort === "string" ? params.sort : "lastActivity";
  const search = typeof params?.search === "string" ? params.search : "";

  const [cases, allRegions, owners] = await Promise.all([
    prisma.case.findMany({
      where: {
        status: {
          notIn: ["CLOSED", "COMPLETED"],
        },
        ...(selectedOwner ? { ownerUserId: selectedOwner } : {}),
        ...(selectedRegion ? { site: { region: selectedRegion } } : {}),
        ...(search
          ? {
              OR: [
                { caseReference: { contains: search, mode: "insensitive" } },
                { title: { contains: search, mode: "insensitive" } },
                { site: { name: { contains: search, mode: "insensitive" } } },
                { plot: { plotNumber: { contains: search, mode: "insensitive" } } },
              ],
            }
          : {}),
      },
      include: {
        site: true,
        plot: true,
        ownerUser: true,
      },
    }),
    prisma.site.findMany({
      where: { region: { not: null } },
      select: { region: true },
      distinct: ["region"],
      orderBy: { region: "asc" },
    }),
    prisma.user.findMany({
      where: { active: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const sortedCases = cases.slice().sort((left, right) => {
    if (sort === "nextAction") {
      const leftTime = left.nextActionDueDate ? new Date(left.nextActionDueDate).getTime() : Number.MAX_SAFE_INTEGER;
      const rightTime = right.nextActionDueDate ? new Date(right.nextActionDueDate).getTime() : Number.MAX_SAFE_INTEGER;
      return leftTime - rightTime;
    }

    if (sort === "severity") {
      return severityWeight(right.severity) - severityWeight(left.severity);
    }

    if (sort === "site") {
      return left.site.name.localeCompare(right.site.name, undefined, { sensitivity: "base" });
    }

    const leftTime = left.lastActivityDate ? new Date(left.lastActivityDate).getTime() : 0;
    const rightTime = right.lastActivityDate ? new Date(right.lastActivityDate).getTime() : 0;
    return rightTime - leftTime;
  });

  const regions = allRegions.map((item) => item.region).filter((value): value is string => Boolean(value));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tasks"
        description="All unresolved tasks across the business, with filters and sorting for daily operational control."
        actions={
          <Link href="/cases/new">
            <Button>New defect</Button>
          </Link>
        }
      />

      <Card>
        <TaskFilters regions={regions} owners={owners} search={search} region={selectedRegion} ownerUserId={selectedOwner} sort={sort} />
      </Card>

      <Card>
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold tracking-[-0.03em]">Open tasks</h2>
          <div className="text-xs text-[var(--muted-foreground)]">
            Showing {sortedCases.length} unresolved record{sortedCases.length === 1 ? "" : "s"}
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-[8px] border border-[var(--border)]">
          {sortedCases.length === 0 ? (
            <div className="bg-white px-4 py-4 text-sm text-[var(--muted-foreground)]">No unresolved tasks match the current filters.</div>
          ) : (
            <table className="min-w-full border-collapse text-sm">
              <thead className="bg-[var(--muted)] text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">
                <tr>
                  <th className="border-b border-[var(--border)] px-4 py-3">Ref</th>
                  <th className="border-b border-[var(--border)] px-4 py-3">Title</th>
                  <th className="border-b border-[var(--border)] px-4 py-3">Development</th>
                  <th className="border-b border-[var(--border)] px-4 py-3">Plot</th>
                  <th className="border-b border-[var(--border)] px-4 py-3">Status</th>
                  <th className="border-b border-[var(--border)] px-4 py-3">Severity</th>
                  <th className="border-b border-[var(--border)] px-4 py-3">Owner</th>
                  <th className="border-b border-[var(--border)] px-4 py-3">Next action</th>
                  <th className="border-b border-[var(--border)] px-4 py-3">Updated</th>
                  <th className="border-b border-[var(--border)] px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {sortedCases.map((item) => (
                  <tr key={item.id} className="border-b border-[var(--border)] last:border-b-0">
                    <td className="px-4 py-3 font-medium text-[var(--primary)]">{item.caseReference}</td>
                    <td className="px-4 py-3">{item.title}</td>
                    <td className="px-4 py-3">{item.site.name}</td>
                    <td className="px-4 py-3">{item.plot.plotNumber}</td>
                    <td className="px-4 py-3">{item.status}</td>
                    <td className="px-4 py-3">{item.severity}</td>
                    <td className="px-4 py-3">{item.ownerUser?.name ?? "Unassigned"}</td>
                    <td className="px-4 py-3">{item.nextActionDueDate ? formatDate(item.nextActionDueDate) : "Not set"}</td>
                    <td className="px-4 py-3">{item.lastActivityDate ? formatDate(item.lastActivityDate) : "Not updated"}</td>
                    <td className="px-4 py-3">
                      <Link href={`/cases/${item.id}`}>
                        <Button variant="secondary" className="h-8 px-3 text-xs">
                          View
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>
    </div>
  );
}
