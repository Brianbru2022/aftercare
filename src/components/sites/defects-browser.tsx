"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type SiteSummary = {
  id: string;
  name: string;
  code: string | null;
  region: string | null;
  status: string;
  _count: { cases: number };
  plots: Array<{ id: string }>;
};

export function DefectsBrowser({ sites }: { sites: SiteSummary[] }) {
  const [items, setItems] = useState(sites);
  const regions = useMemo(
    () => Array.from(new Set(items.map((site) => site.region?.trim() || "Unassigned region"))).sort((a, b) => a.localeCompare(b)),
    [items],
  );
  const [selectedRegion, setSelectedRegion] = useState<string | null>(regions[0] ?? null);
  const activeRegion = selectedRegion && regions.includes(selectedRegion) ? selectedRegion : (regions[0] ?? null);

  const regionSites = useMemo(
    () => items.filter((site) => (site.region?.trim() || "Unassigned region") === activeRegion),
    [activeRegion, items],
  );

  async function deleteDevelopment(siteId: string) {
    const confirmed = window.confirm("Delete this development and all of its plots, defects, communications, appointments, and documents?");
    if (!confirmed) {
      return;
    }

    const response = await fetch(`/api/sites/${siteId}`, { method: "DELETE" });
    if (response.ok) {
      setItems((current) => current.filter((site) => site.id !== siteId));
    }
  }

  return (
    <div className="space-y-6">
      <Card className="space-y-4 p-6">
        <div className="flex items-center gap-3">
          <Badge>Step 1</Badge>
          <h2 className="text-xl font-semibold tracking-[-0.03em]">Choose a region</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {regions.map((regionName) => {
            const siteCount = items.filter((site) => (site.region?.trim() || "Unassigned region") === regionName).length;

            return (
              <button key={regionName} type="button" onClick={() => setSelectedRegion(regionName)} className="text-left">
                <Card
                  className={
                    regionName === activeRegion
                      ? "border-[var(--border-strong)] bg-[linear-gradient(180deg,rgba(230,240,248,0.92)_0%,rgba(213,228,239,0.92)_100%)]"
                      : "bg-white/55"
                  }
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--muted-foreground)]">Region</p>
                  <h3 className="mt-3 text-xl font-semibold tracking-[-0.03em]">{regionName}</h3>
                  <p className="mt-2 text-sm text-[var(--muted-foreground)]">
                    {siteCount} development{siteCount === 1 ? "" : "s"}
                  </p>
                </Card>
              </button>
            );
          })}
        </div>
      </Card>

      <Card className="space-y-4 p-6">
        <div className="flex items-center gap-3">
          <Badge>Step 2</Badge>
          <h2 className="text-xl font-semibold tracking-[-0.03em]">
            {activeRegion ? `Choose a development in ${activeRegion}` : "Choose a development"}
          </h2>
        </div>

        {!activeRegion ? (
          <div className="rounded-[20px] border border-dashed border-white/50 bg-white/35 px-5 py-6 text-sm text-[var(--muted-foreground)]">
            Pick a region above to reveal the available developments.
          </div>
        ) : regionSites.length === 0 ? (
          <div className="rounded-[20px] border border-dashed border-white/50 bg-white/35 px-5 py-6 text-sm text-[var(--muted-foreground)]">
            No developments are currently assigned to this region. Fixed Scottish council regions disappear automatically once they have no developments.
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {regionSites.map((site) => (
              <Card key={site.id} className="flex min-h-[220px] flex-col justify-between bg-white/55">
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Badge>Development</Badge>
                    <span className="text-sm text-[var(--muted-foreground)]">{site.code ?? "No code"}</span>
                  </div>
                  <div>
                    <h3 className="text-2xl font-semibold tracking-[-0.03em]">{site.name}</h3>
                    <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
                      {site.plots.length} plots and {site._count.cases} defects recorded.
                    </p>
                  </div>
                  <p className="text-sm text-[var(--muted-foreground)]">Status: {site.status}</p>
                </div>
                <div className="flex gap-3 pt-6">
                  <Link href={`/sites/${site.id}`}>
                    <Button>Open development</Button>
                  </Link>
                  <Button variant="ghost" onClick={() => deleteDevelopment(site.id)}>
                    Delete
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
