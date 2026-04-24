import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { caseSeverityLabels, caseStatusLabels } from "@/features/cases/case-form-labels";
import { formatDate } from "@/lib/utils";

export function CaseSummaryCard({
  item,
}: {
  item: {
    caseReference: string;
    title: string;
    status: keyof typeof caseStatusLabels;
    severity: keyof typeof caseSeverityLabels;
    site: { name: string };
    plot: { plotNumber: string; addressLine1: string };
    ownerUser?: { name: string } | null;
    reportedDate?: Date | null;
    lastActivityDate?: Date | null;
  };
}) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-[var(--muted-foreground)]">{item.caseReference}</p>
          <h2 className="mt-1 text-2xl font-semibold">{item.title}</h2>
        </div>
        <div className="flex gap-2">
          <Badge>{caseStatusLabels[item.status]}</Badge>
          <Badge>{caseSeverityLabels[item.severity]}</Badge>
        </div>
      </div>
      <div className="mt-5 grid gap-3 text-sm md:grid-cols-2">
        <div>
          <p className="text-[var(--muted-foreground)]">Site</p>
          <p>{item.site.name}</p>
        </div>
        <div>
          <p className="text-[var(--muted-foreground)]">Plot</p>
          <p>
            Plot {item.plot.plotNumber}, {item.plot.addressLine1}
          </p>
        </div>
        <div>
          <p className="text-[var(--muted-foreground)]">Owner</p>
          <p>{item.ownerUser?.name ?? "Unassigned"}</p>
        </div>
        <div>
          <p className="text-[var(--muted-foreground)]">Status</p>
          <p>{caseStatusLabels[item.status]}</p>
        </div>
        <div>
          <p className="text-[var(--muted-foreground)]">Raised</p>
          <p>{formatDate(item.reportedDate)}</p>
        </div>
        <div>
          <p className="text-[var(--muted-foreground)]">Last activity</p>
          <p>{formatDate(item.lastActivityDate)}</p>
        </div>
      </div>
    </Card>
  );
}
