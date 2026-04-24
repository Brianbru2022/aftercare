import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function AdminPage() {
  return (
    <div>
      <PageHeader title="Admin" description="Core reference libraries and setup." />
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold">Contractor library</h2>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            Maintain subcontractors and main contractors with trade and contact details.
          </p>
          <div className="mt-4">
            <Link href="/contractors/library">
              <Button>Open contractor library</Button>
            </Link>
          </div>
        </Card>
        <Card>
          <h2 className="text-lg font-semibold">Trade library</h2>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            Manage the controlled trade list in settings and use it in contractor dropdowns.
          </p>
          <div className="mt-4">
            <Link href="/settings/trades">
              <Button variant="secondary">Open trade library</Button>
            </Link>
          </div>
        </Card>
        <Card>
          <h2 className="text-lg font-semibold">Current scope</h2>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            Sites, plots, cases, communications, appointments, documents, and contractor setup are available.
          </p>
        </Card>
      </div>
    </div>
  );
}
