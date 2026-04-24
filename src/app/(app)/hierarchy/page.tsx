import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

function groupByRegion<
  T extends {
    region: string | null;
  },
>(items: T[]) {
  return items.reduce(
    (accumulator, item) => {
      const regionName = item.region?.trim() || "Unassigned region";
      const existing = accumulator.get(regionName) ?? [];
      existing.push(item);
      accumulator.set(regionName, existing);
      return accumulator;
    },
    new Map<string, T[]>(),
  );
}

export default async function HierarchyPage() {
  const sites = await prisma.site.findMany({
    orderBy: [{ region: "asc" }, { name: "asc" }],
    include: {
      plots: {
        orderBy: [{ plotNumber: "asc" }],
        include: {
          _count: { select: { cases: true } },
          cases: {
            orderBy: [{ lastActivityDate: "desc" }, { createdAt: "desc" }],
            select: {
              id: true,
              caseReference: true,
              title: true,
              status: true,
              lastActivityDate: true,
            },
          },
        },
      },
      _count: {
        select: {
          plots: true,
          cases: true,
        },
      },
    },
  });

  const regions = Array.from(groupByRegion(sites).entries()).sort(([left], [right]) => left.localeCompare(right));

  return (
    <div>
      <PageHeader
        title="Hierarchy"
        description="Browse the business in operational order: regions first, then the sites, plots, and live cases beneath them."
        actions={
          <div className="flex gap-3">
            <Link href="/sites/new">
              <Button variant="secondary">New site</Button>
            </Link>
            <Link href="/cases/new">
              <Button>New case</Button>
            </Link>
          </div>
        }
      />
      <div className="space-y-6">
        {regions.map(([regionName, regionSites]) => (
          <Card key={regionName} className="space-y-5 p-6">
            <div className="flex flex-wrap items-center gap-3">
              <Badge>Region</Badge>
              <h2 className="text-2xl font-semibold tracking-[-0.03em] text-[var(--foreground)]">{regionName}</h2>
              <span className="text-sm text-[var(--muted-foreground)]">
                {regionSites.length} site{regionSites.length === 1 ? "" : "s"}
              </span>
            </div>

            <div className="space-y-4">
              {regionSites.map((site) => (
                <div key={site.id} className="rounded-[24px] border border-white/35 bg-white/45 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_16px_32px_rgba(15,23,35,0.05)]">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-3">
                        <Badge className="bg-[linear-gradient(180deg,rgba(227,240,250,0.94)_0%,rgba(203,224,239,0.94)_100%)]">Site</Badge>
                        <Link href={`/sites/${site.id}`} className="text-xl font-semibold tracking-[-0.02em] hover:underline">
                          {site.name}
                        </Link>
                        <span className="text-sm text-[var(--muted-foreground)]">{site.code ?? "No code"}</span>
                      </div>
                      <p className="text-sm text-[var(--muted-foreground)]">
                        {site._count.plots} plot{site._count.plots === 1 ? "" : "s"} and {site._count.cases} case{site._count.cases === 1 ? "" : "s"}
                      </p>
                    </div>
                    <Link href={`/plots/new?siteId=${site.id}`}>
                      <Button variant="ghost">Add plot</Button>
                    </Link>
                  </div>

                  <div className="mt-5 space-y-3 border-l border-white/55 pl-5">
                    {site.plots.length === 0 ? (
                      <div className="rounded-[18px] border border-dashed border-white/50 bg-white/35 px-4 py-4 text-sm text-[var(--muted-foreground)]">
                        No plots under this site yet.
                      </div>
                    ) : (
                      site.plots.map((plot) => (
                        <div key={plot.id} className="rounded-[20px] border border-white/45 bg-[linear-gradient(180deg,rgba(255,255,255,0.62)_0%,rgba(240,246,250,0.58)_100%)] p-4">
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="space-y-2">
                              <div className="flex flex-wrap items-center gap-3">
                                <Badge className="bg-[linear-gradient(180deg,rgba(245,247,250,0.98)_0%,rgba(224,231,237,0.98)_100%)]">Plot</Badge>
                                <Link href={`/plots/${plot.id}`} className="text-lg font-semibold hover:underline">
                                  Plot {plot.plotNumber}
                                </Link>
                                <span className="text-sm text-[var(--muted-foreground)]">{plot.addressLine1}</span>
                              </div>
                              <p className="text-sm text-[var(--muted-foreground)]">
                                {plot._count.cases} case{plot._count.cases === 1 ? "" : "s"}
                              </p>
                            </div>
                            <Link href={`/cases/new?plotId=${plot.id}`}>
                              <Button variant="ghost">Add case</Button>
                            </Link>
                          </div>

                          <div className="mt-4 space-y-2 border-l border-white/60 pl-5">
                            {plot.cases.length === 0 ? (
                              <div className="rounded-[16px] border border-dashed border-white/45 bg-white/35 px-4 py-3 text-sm text-[var(--muted-foreground)]">
                                No cases recorded for this plot.
                              </div>
                            ) : (
                              plot.cases.map((item) => (
                                <div
                                  key={item.id}
                                  className="flex flex-wrap items-center justify-between gap-4 rounded-[18px] border border-white/50 bg-white/55 px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]"
                                >
                                  <div className="min-w-0 space-y-1">
                                    <div className="flex flex-wrap items-center gap-3">
                                      <Badge className="bg-[linear-gradient(180deg,rgba(255,255,255,0.98)_0%,rgba(230,236,241,0.98)_100%)]">Case</Badge>
                                      <Link href={`/cases/${item.id}`} className="font-semibold hover:underline">
                                        {item.caseReference}
                                      </Link>
                                      <span className="text-sm font-medium text-[var(--foreground)]">{item.title}</span>
                                    </div>
                                    <p className="text-sm text-[var(--muted-foreground)]">
                                      {item.status} {item.lastActivityDate ? `• Last activity ${formatDate(item.lastActivityDate)}` : ""}
                                    </p>
                                  </div>
                                  <Link href={`/cases/${item.id}`}>
                                    <Button variant="secondary">Open case</Button>
                                  </Link>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
