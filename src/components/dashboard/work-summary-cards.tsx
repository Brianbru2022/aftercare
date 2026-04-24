import { Card } from "@/components/ui/card";

export function WorkSummaryCards({
  assignedOpenCases,
  overdueActions,
  dueToday,
}: {
  assignedOpenCases: number;
  overdueActions: number;
  dueToday: number;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card>
        <p className="text-sm text-[var(--muted-foreground)]">Assigned open defects</p>
        <p className="mt-3 text-3xl font-semibold">{assignedOpenCases}</p>
      </Card>
      <Card>
        <p className="text-sm text-[var(--muted-foreground)]">Overdue next actions</p>
        <p className="mt-3 text-3xl font-semibold">{overdueActions}</p>
      </Card>
      <Card>
        <p className="text-sm text-[var(--muted-foreground)]">Due today</p>
        <p className="mt-3 text-3xl font-semibold">{dueToday}</p>
      </Card>
    </div>
  );
}
