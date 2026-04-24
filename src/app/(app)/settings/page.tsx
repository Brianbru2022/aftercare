import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";

export default function SettingsPage() {
  return (
    <div>
      <PageHeader title="Reports" description="Portfolio reporting and analytics." />
      <Card>
        <h2 className="text-xl font-semibold tracking-[-0.03em]">Coming soon</h2>
        <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
          Reporting dashboards, KPI summaries, trend analysis, and portfolio exports will be added here.
        </p>
      </Card>
    </div>
  );
}
