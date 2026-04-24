import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getPlot } from "@/features/plots/plot.service";
import { formatDate } from "@/lib/utils";

function isOpenStatus(status: string) {
  return status !== "CLOSED" && status !== "COMPLETED";
}

export default async function PlotDetailPage({ params }: { params: Promise<{ plotId: string }> }) {
  const { plotId } = await params;
  const plot = await getPlot(plotId);
  if (!plot) {
    notFound();
  }

  const openCases = plot.cases.filter((item) => isOpenStatus(item.status));
  const areaLabel = plot.isGeneralSitePlot ? "General site snagging" : `Plot ${plot.plotNumber}`;
  const areaDescription = plot.isGeneralSitePlot ? `${plot.site.name} - Shared development snagging area` : `${plot.site.name} - ${plot.addressLine1}`;

  return (
    <div className="space-y-6">
      <PageHeader
        title={areaLabel}
        description={areaDescription}
        actions={
          <div className="flex gap-3">
            <Link href={`/cases/new?plotId=${plot.id}`}>
              <Button>Log defect</Button>
            </Link>
            <Link href={`/plots/${plot.id}/edit`}>
              <Button variant="secondary">Edit area</Button>
            </Link>
          </div>
        }
      />

      <Card className="rounded-[16px] border-[rgba(11,125,128,0.12)] bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(246,251,252,0.94))] px-5 py-4 shadow-[0_14px_30px_rgba(12,48,62,0.08)]">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">Address</p>
            <p className="mt-1 text-sm font-medium text-[var(--foreground)]">{plot.addressLine1}</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">Location</p>
            <p className="mt-1 text-sm font-medium text-[var(--foreground)]">
              {[plot.town, plot.postcode].filter(Boolean).join(", ") || "-"}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">Status</p>
            <p className="mt-1 text-sm font-medium text-[var(--foreground)]">
              {plot.plotStatus}
              {plot.completedFlag ? ` - Completed ${formatDate(plot.completionDate)}` : ""}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">
              {plot.isGeneralSitePlot ? "Area contact" : "Client"}
            </p>
            <p className="mt-1 text-sm font-medium text-[var(--foreground)]">{plot.isGeneralSitePlot ? "-" : plot.clientName ?? "-"}</p>
          </div>
          {!plot.isGeneralSitePlot ? (
            <>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">Email</p>
                <p className="mt-1 text-sm font-medium text-[var(--foreground)]">{plot.clientEmail ?? "-"}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">Phone</p>
                <p className="mt-1 text-sm font-medium text-[var(--foreground)]">{plot.clientPhone ?? "-"}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">Moved in</p>
                <p className="mt-1 text-sm font-medium text-[var(--foreground)]">{plot.movedInDate ? formatDate(plot.movedInDate) : "-"}</p>
              </div>
            </>
          ) : null}
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <p className="text-sm text-[var(--muted-foreground)]">Total cases</p>
          <p className="mt-3 text-3xl font-semibold">{plot.cases.length}</p>
        </Card>
        <Card>
          <p className="text-sm text-[var(--muted-foreground)]">Open cases</p>
          <p className="mt-3 text-3xl font-semibold">{openCases.length}</p>
        </Card>
        <Card>
          <p className="text-sm text-[var(--muted-foreground)]">Latest activity</p>
          <p className="mt-3 text-lg font-semibold">
            {plot.cases[0]?.lastActivityDate ? formatDate(plot.cases[0].lastActivityDate) : "No activity yet"}
          </p>
        </Card>
      </div>

      <Card>
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold">Cases for this area</h2>
          <div className="text-xs text-[var(--muted-foreground)]">
            Showing {plot.cases.length} record{plot.cases.length === 1 ? "" : "s"}
          </div>
        </div>
        <div className="mt-4 overflow-hidden rounded-[12px] border border-[var(--border)] bg-white">
          {plot.cases.length === 0 ? (
            <div className="p-4 text-sm text-[var(--muted-foreground)]">No defects are currently logged for this area.</div>
          ) : (
            <table className="min-w-full border-collapse text-sm">
              <thead className="bg-[linear-gradient(180deg,rgba(14,123,126,0.96),rgba(11,108,111,0.96))] text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-white">
                <tr>
                  <th className="border-b border-[rgba(255,255,255,0.10)] px-4 py-3">Ref</th>
                  <th className="border-b border-[rgba(255,255,255,0.10)] px-4 py-3">Title</th>
                  <th className="border-b border-[rgba(255,255,255,0.10)] px-4 py-3">Status</th>
                  <th className="border-b border-[rgba(255,255,255,0.10)] px-4 py-3">Severity</th>
                  <th className="border-b border-[rgba(255,255,255,0.10)] px-4 py-3">Raised</th>
                  <th className="border-b border-[rgba(255,255,255,0.10)] px-4 py-3">Updated</th>
                  <th className="border-b border-[rgba(255,255,255,0.10)] px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {plot.cases.map((item, index) => (
                  <tr key={item.id} className={index % 2 === 0 ? "border-b border-[var(--border)] last:border-b-0" : "border-b border-[var(--border)] bg-[rgba(247,250,251,0.74)] last:border-b-0"}>
                    <td className="px-4 py-3 font-medium text-[var(--primary)]">{item.caseReference}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-[var(--foreground)]">{item.title}</div>
                      <div className="mt-1 text-xs text-[var(--muted-foreground)]">{item.description}</div>
                    </td>
                    <td className="px-4 py-3">{item.status}</td>
                    <td className="px-4 py-3 text-[var(--muted-foreground)]">{item.severity}</td>
                    <td className="px-4 py-3 text-[var(--muted-foreground)]">{formatDate(item.reportedDate)}</td>
                    <td className="px-4 py-3 text-[var(--muted-foreground)]">
                      {item.lastActivityDate ? formatDate(item.lastActivityDate) : "Not updated"}
                    </td>
                    <td className="px-4 py-3 text-right">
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
