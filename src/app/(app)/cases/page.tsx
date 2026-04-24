import Link from "next/link";
import { DevelopmentRegionFilter } from "@/components/sites/development-region-filter";
import { DevelopmentCards } from "@/components/sites/development-cards";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";

export default async function CasesPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const selectedRegion = typeof params?.region === "string" ? params.region : "";

  const sites = await prisma.site.findMany({
    where: selectedRegion ? { region: selectedRegion } : {},
    orderBy: [{ region: "asc" }, { name: "asc" }],
    include: {
      _count: { select: { plots: true, cases: true } },
    },
  });

  const allRegions = await prisma.site.findMany({
    where: { region: { not: null } },
    select: { region: true },
    distinct: ["region"],
    orderBy: { region: "asc" },
  });

  const regions = allRegions.map((item) => item.region).filter((value): value is string => Boolean(value));

  return (
    <div>
      <PageHeader
        title="Developments"
        description="Browse active projects and jump into a development workspace."
        actions={
          <div className="flex gap-3">
            <DevelopmentRegionFilter regions={regions} value={selectedRegion} />
            <Link href="/sites/new">
              <Button className="h-10 w-10 px-0 text-2xl leading-none" aria-label="New development">
                +
              </Button>
            </Link>
          </div>
        }
      />

      {sites.length === 0 ? (
        <Card>
          <h2 className="text-lg font-semibold">No developments found</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
            {selectedRegion ? `There are no developments in ${selectedRegion}.` : "No developments have been created yet."}
          </p>
        </Card>
      ) : (
        <DevelopmentCards initialSites={sites} />
      )}
    </div>
  );
}
