"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { formatDate } from "@/lib/utils";

type PlotWorkspacePlot = {
  id: string;
  plotNumber: string;
  isGeneralSitePlot: boolean;
  addressLine1: string;
  houseType: string | null;
  _count: { cases: number };
  cases: Array<{
    id: string;
    caseReference: string;
    title: string;
    status: string;
    lastActivityDate: string | Date | null;
    ownerUser: { name: string } | null;
  }>;
};

export function SitePlotWorkspace({
  siteId,
  plots,
}: {
  siteId: string;
  plots: PlotWorkspacePlot[];
}) {
  const [selectedPlotId, setSelectedPlotId] = useState<string>(plots[0]?.id ?? "");
  const [isOpen, setIsOpen] = useState(false);

  const selectedPlot = useMemo(() => plots.find((plot) => plot.id === selectedPlotId) ?? plots[0], [plots, selectedPlotId]);

  if (!selectedPlot) {
    return null;
  }

  return (
    <>
      <Card>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <Badge>Tickets</Badge>
              <h2 className="text-xl font-semibold tracking-[-0.03em]">Select a plot to jump to that location</h2>
            </div>
            <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
              Choose a plot or the general site snagging area, then open its working screen.
            </p>
          </div>
          <div className="flex w-full max-w-[460px] gap-3">
            <Select value={selectedPlotId} onChange={(event) => setSelectedPlotId(event.target.value)}>
              {plots.map((plot) => (
                <option key={plot.id} value={plot.id}>
                  {plot.isGeneralSitePlot ? "General site snagging" : plot.plotNumber}
                </option>
              ))}
            </Select>
            <Button onClick={() => setIsOpen(true)}>Open</Button>
          </div>
        </div>
      </Card>

      {isOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(15,23,35,0.32)] px-6 py-8 backdrop-blur-[2px]">
          <div className="max-h-[88vh] w-full max-w-5xl overflow-auto rounded-[12px] border border-[var(--border)] bg-white p-6 shadow-[0_20px_60px_rgba(10,24,38,0.18)]">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <Badge>{selectedPlot.isGeneralSitePlot ? "General" : "Plot"}</Badge>
                  <h3 className="text-2xl font-semibold tracking-[-0.03em]">
                    {selectedPlot.isGeneralSitePlot ? "General site snagging" : selectedPlot.plotNumber}
                  </h3>
                </div>
                <p className="mt-2 text-sm text-[var(--muted-foreground)]">{selectedPlot.addressLine1}</p>
                {selectedPlot.houseType ? <p className="mt-1 text-sm text-[var(--muted-foreground)]">House type: {selectedPlot.houseType}</p> : null}
              </div>
              <div className="flex gap-3">
                <Link href={`/plots/${selectedPlot.id}`}>
                  <Button variant="secondary">Open</Button>
                </Link>
                <Link href={`/cases/new?plotId=${selectedPlot.id}`}>
                  <Button>Log defect</Button>
                </Link>
                <Button variant="ghost" onClick={() => setIsOpen(false)}>
                  Close
                </Button>
              </div>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
              <Card>
                <h4 className="text-lg font-semibold">Area summary</h4>
                <div className="mt-4 space-y-3 text-sm leading-6">
                  <p>Site workspace: {siteId}</p>
                  <p>Selected area: {selectedPlot.isGeneralSitePlot ? "General site snagging" : selectedPlot.plotNumber}</p>
                  <p>Open tickets: {selectedPlot._count.cases}</p>
                </div>
              </Card>

              <Card>
                <div className="flex items-center justify-between gap-4">
                  <h4 className="text-lg font-semibold">Tickets</h4>
                  <div className="text-xs text-[var(--muted-foreground)]">
                    Showing {selectedPlot.cases.length} record{selectedPlot.cases.length === 1 ? "" : "s"}
                  </div>
                </div>
                <div className="mt-4 overflow-hidden rounded-[8px] border border-[var(--border)]">
                  {selectedPlot.cases.length === 0 ? (
                    <div className="bg-white px-4 py-4 text-sm text-[var(--muted-foreground)]">
                      No defects are currently logged for this area.
                    </div>
                  ) : (
                    <table className="min-w-full border-collapse text-sm">
                      <thead className="bg-[var(--muted)] text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">
                        <tr>
                          <th className="border-b border-[var(--border)] px-4 py-3">Ref</th>
                          <th className="border-b border-[var(--border)] px-4 py-3">Title</th>
                          <th className="border-b border-[var(--border)] px-4 py-3">Status</th>
                          <th className="border-b border-[var(--border)] px-4 py-3">Updated</th>
                          <th className="border-b border-[var(--border)] px-4 py-3">Action</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white">
                        {selectedPlot.cases.map((item) => (
                          <tr key={item.id} className="border-b border-[var(--border)] last:border-b-0">
                            <td className="px-4 py-3 font-medium text-[var(--primary)]">{item.caseReference}</td>
                            <td className="px-4 py-3">{item.title}</td>
                            <td className="px-4 py-3">
                              {item.status}
                              <div className="text-xs text-[var(--muted-foreground)]">{item.ownerUser ? item.ownerUser.name : "Unassigned"}</div>
                            </td>
                            <td className="px-4 py-3 text-[var(--muted-foreground)]">{item.lastActivityDate ? formatDate(item.lastActivityDate) : "Not updated"}</td>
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
          </div>
        </div>
      ) : null}
    </>
  );
}
