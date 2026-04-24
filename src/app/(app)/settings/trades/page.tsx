import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { getTrades } from "@/features/trades/trade.service";

export default async function TradesPage() {
  const trades = await getTrades();

  return (
    <div>
      <PageHeader
        title="Trade library"
        description="Manage trade options used across contractor records."
        actions={
          <Link href="/settings/trades/new">
            <Button>New trade</Button>
          </Link>
        }
      />
      <DataTable headers={["Trade", "Status", "Contractors"]}>
        {trades.map((trade) => (
          <tr key={trade.id} className="border-t border-[var(--border)]">
            <td className="px-4 py-3">
              <Link href={`/settings/trades/${trade.id}/edit`} className="font-medium hover:underline">
                {trade.name}
              </Link>
            </td>
            <td className="px-4 py-3">{trade.activeFlag ? "Active" : "Inactive"}</td>
            <td className="px-4 py-3">{trade._count.contractors}</td>
          </tr>
        ))}
      </DataTable>
    </div>
  );
}
