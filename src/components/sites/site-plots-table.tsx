"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

type PlotSummary = {
  id: string;
  plotNumber: string;
  isGeneralSitePlot: boolean;
  addressLine1: string;
  houseType: string | null;
  planStatus?: string | null;
  cases: Array<{
    id: string;
    title: string;
    status: string;
    severity?: string | null;
    lastActivityDate: string | Date | null;
  }>;
};

const plotPlanStatusLabels: Record<string, string> = {
  AVAILABLE: "Available",
  RESERVED_SOLD: "Reserved / sold",
  FUTURE_RELEASE: "Future release",
  UNKNOWN: "Unknown",
};

const planStatusTone: Record<string, string> = {
  AVAILABLE: "border-[rgba(38,132,92,0.2)] bg-[rgba(38,132,92,0.08)] text-[rgba(38,102,72,1)]",
  RESERVED_SOLD: "border-[rgba(182,55,72,0.18)] bg-[rgba(182,55,72,0.08)] text-[rgba(146,39,54,1)]",
  FUTURE_RELEASE: "border-[rgba(54,104,177,0.18)] bg-[rgba(54,104,177,0.08)] text-[rgba(36,79,141,1)]",
  UNKNOWN: "border-[rgba(116,132,148,0.18)] bg-[rgba(116,132,148,0.08)] text-[rgba(79,96,113,1)]",
};

function isOpenStatus(status: string) {
  return status !== "CLOSED" && status !== "COMPLETED";
}

export function SitePlotsTable({
  siteId,
  plots,
}: {
  siteId: string;
  plots: PlotSummary[];
}) {
  const liveOpenDefects = plots.reduce((count, plot) => count + plot.cases.filter((item) => isOpenStatus(item.status)).length, 0);

  return (
    <Card className="rounded-[18px] border-[rgba(11,125,128,0.14)] bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(246,251,252,0.96))] p-0 shadow-[0_18px_42px_rgba(12,48,62,0.10)]">
      <div className="border-b border-[rgba(11,125,128,0.10)] bg-[linear-gradient(180deg,rgba(12,131,133,0.06),rgba(255,255,255,0.00))] px-6 py-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <Badge className="border-[rgba(11,125,128,0.16)] bg-white text-[var(--primary)]">Plot register</Badge>
              <h2 className="text-[26px] font-semibold tracking-[-0.04em] text-[var(--foreground)]">Plots and defect summary</h2>
            </div>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--muted-foreground)]">
              Each plot is shown with its current address, house type, live open defects, and latest activity so the development team can work from one clean operational list.
            </p>
          </div>

          <div className="grid min-w-[250px] grid-cols-2 gap-3">
            <div className="rounded-[14px] border border-[rgba(11,125,128,0.10)] bg-white px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
              <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--muted-foreground)]">Plotted homes</div>
              <div className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-[var(--foreground)]">
                {plots.filter((plot) => !plot.isGeneralSitePlot).length}
              </div>
            </div>
            <div className="rounded-[14px] border border-[rgba(11,125,128,0.10)] bg-white px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
              <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--muted-foreground)]">Open defects</div>
              <div className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-[var(--foreground)]">{liveOpenDefects}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 py-6">
        <div className="overflow-hidden rounded-[16px] border border-[rgba(11,125,128,0.12)] bg-white shadow-[0_12px_24px_rgba(10,24,38,0.05)]">
          <table className="min-w-full border-collapse text-sm">
            <thead className="bg-[linear-gradient(180deg,rgba(14,123,126,0.96),rgba(11,108,111,0.96))] text-left text-[11px] font-semibold uppercase tracking-[0.14em] text-white">
              <tr>
                <th className="border-b border-[rgba(255,255,255,0.10)] px-5 py-4">Plot</th>
                <th className="border-b border-[rgba(255,255,255,0.10)] px-5 py-4">Address</th>
                <th className="border-b border-[rgba(255,255,255,0.10)] px-5 py-4">House type</th>
                <th className="border-b border-[rgba(255,255,255,0.10)] px-5 py-4">Plan status</th>
                <th className="border-b border-[rgba(255,255,255,0.10)] px-5 py-4">Open defects</th>
                <th className="border-b border-[rgba(255,255,255,0.10)] px-5 py-4">Latest activity</th>
                <th className="border-b border-[rgba(255,255,255,0.10)] px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white">
              {plots.map((plot, index) => {
                const openCases = plot.cases.filter((item) => isOpenStatus(item.status));
                const latestCase = plot.cases
                  .slice()
                  .sort((left, right) => {
                    const leftTime = left.lastActivityDate ? new Date(left.lastActivityDate).getTime() : 0;
                    const rightTime = right.lastActivityDate ? new Date(right.lastActivityDate).getTime() : 0;
                    return rightTime - leftTime;
                  })[0];

                const openDefectTone =
                  openCases.length === 0
                    ? "bg-[rgba(38,132,92,0.08)] text-[rgba(38,102,72,1)]"
                    : openCases.some((item) => item.severity === "URGENT")
                      ? "bg-[rgba(182,55,72,0.10)] text-[rgba(146,39,54,1)]"
                      : "bg-[rgba(216,139,36,0.10)] text-[rgba(150,96,23,1)]";

                return (
                  <tr
                    key={plot.id}
                    className={
                      index % 2 === 0
                        ? "border-b border-[var(--border)] align-top last:border-b-0"
                        : "border-b border-[var(--border)] align-top last:border-b-0 bg-[rgba(247,250,251,0.74)]"
                    }
                  >
                    <td className="px-5 py-4">
                      <div className="font-semibold tracking-[-0.02em] text-[var(--primary)]">
                        {plot.isGeneralSitePlot ? "General site snagging" : plot.plotNumber}
                      </div>
                      <div className="mt-1 text-xs text-[var(--muted-foreground)]">
                        {plot.isGeneralSitePlot ? "Shared development area" : "Individual plot"}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-medium text-[var(--foreground)]">{plot.addressLine1}</div>
                    </td>
                    <td className="px-5 py-4">
                      {plot.houseType ? (
                        <span className="inline-flex rounded-full border border-[rgba(11,125,128,0.14)] bg-[linear-gradient(180deg,rgba(11,125,128,0.12),rgba(11,125,128,0.05))] px-3 py-1 text-xs font-semibold text-[var(--primary)] shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
                          {plot.houseType}
                        </span>
                      ) : (
                        <span className="text-[var(--muted-foreground)]">Not set</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] ${
                          planStatusTone[plot.planStatus ?? "UNKNOWN"] ?? planStatusTone.UNKNOWN
                        }`}
                      >
                        {plot.planStatus ? plotPlanStatusLabels[plot.planStatus] ?? plot.planStatus : "Unknown"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className={`inline-flex min-w-[68px] items-center justify-center rounded-full px-3 py-1 text-xs font-semibold ${openDefectTone}`}>
                        {openCases.length} live
                      </div>
                      <div className="mt-2 text-xs text-[var(--muted-foreground)]">
                        {openCases.length === 0
                          ? "No live defects"
                          : openCases.some((item) => item.severity === "URGENT")
                            ? "Urgent issue present"
                            : "Active follow-up required"}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-[var(--muted-foreground)]">
                      {latestCase?.lastActivityDate ? (
                        <>
                          <div className="font-medium text-[var(--foreground)]">{formatDate(latestCase.lastActivityDate)}</div>
                          <div className="mt-1 text-xs">{latestCase.title}</div>
                        </>
                      ) : (
                        "No activity yet"
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <Link href={`/plots/${plot.id}`}>
                          <Button
                            variant={plot.isGeneralSitePlot ? "primary" : "secondary"}
                            className={`h-9 rounded-full border-[rgba(11,125,128,0.12)] px-4 text-xs ${plot.isGeneralSitePlot ? "" : "text-[var(--primary)]"}`}
                          >
                            Open
                          </Button>
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex justify-end px-6 pb-6">
        <Link href={`/sites/${siteId}/edit`}>
          <Button variant="ghost" className="rounded-full px-5">
            Edit development details
          </Button>
        </Link>
      </div>
    </Card>
  );
}
