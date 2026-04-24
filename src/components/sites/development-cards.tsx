"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type DevelopmentCardItem = {
  id: string;
  name: string;
  code: string | null;
  region: string | null;
  status: string;
  planImagePath?: string | null;
  _count: { plots: number; cases: number };
};

export function DevelopmentCards({ initialSites }: { initialSites: DevelopmentCardItem[] }) {
  const [sites, setSites] = useState(initialSites);

  async function deleteProject(siteId: string) {
    const confirmed = window.confirm("Delete this development and all related plots and cases?");
    if (!confirmed) {
      return;
    }

    const response = await fetch(`/api/sites/${siteId}`, { method: "DELETE" });
    if (response.ok) {
      setSites((current) => current.filter((site) => site.id !== siteId));
    }
  }

  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {sites.map((site) => (
        <Card key={site.id} className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--muted-foreground)]">{site.region ?? "Unassigned region"}</p>
              <h2 className="mt-1 text-xl font-semibold tracking-[-0.03em]">{site.name}</h2>
              <p className="mt-1 text-sm text-[var(--muted-foreground)]">Code: {site.code ?? "Not set"}</p>
            </div>
            <span className="rounded-sm border border-[var(--border)] bg-[var(--muted)] px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">
              {site.status}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 rounded-[8px] border border-[var(--border)] bg-[var(--muted)] p-3 text-sm">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">Plots</p>
              <p className="mt-1 text-lg font-semibold">{Math.max(site._count.plots - 1, 0)}</p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">Cases</p>
              <p className="mt-1 text-lg font-semibold">{site._count.cases}</p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">Plan</p>
              <p className="mt-1 text-lg font-semibold">{site.planImagePath ? "AI" : "Manual"}</p>
            </div>
          </div>

          <div className="mt-auto flex gap-3">
            <Link href={`/sites/${site.id}`} className="flex-1">
              <Button className="w-full">Open development</Button>
            </Link>
            <Link href={`/sites/${site.id}/edit`}>
              <Button variant="secondary">Edit</Button>
            </Link>
            <Button variant="ghost" onClick={() => void deleteProject(site.id)}>
              Delete
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}
