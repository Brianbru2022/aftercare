import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { getContractors } from "@/features/contractors/contractor.service";

export default async function ContractorsLibraryPage() {
  const contractors = await getContractors();

  return (
    <div>
      <PageHeader
        title="Contractor library"
        description="Browse and maintain your contractor records."
        actions={
          <div className="flex gap-3">
            <Link href="/contractors">
              <Button variant="secondary">Back</Button>
            </Link>
            <Link href="/contractors/new">
              <Button>Add contractor</Button>
            </Link>
          </div>
        }
      />
      <DataTable headers={["Name", "Trade", "Contact", "Telephone", "Email", "Type", "Status"]}>
        {contractors.map((contractor) => (
          <tr key={contractor.id} className="border-t border-[var(--border)]">
            <td className="px-4 py-3">
              <Link href={`/contractors/${contractor.id}/edit`} className="font-medium hover:underline">
                {contractor.name}
              </Link>
            </td>
            <td className="px-4 py-3">{contractor.trade.name}</td>
            <td className="px-4 py-3">{contractor.contactName}</td>
            <td className="px-4 py-3">{contractor.contactPhone}</td>
            <td className="px-4 py-3">{contractor.contactEmail}</td>
            <td className="px-4 py-3">{contractor.isMainContractor ? "Main contractor" : "Subcontractor"}</td>
            <td className="px-4 py-3">{contractor.activeFlag ? "Active" : "Inactive"}</td>
          </tr>
        ))}
      </DataTable>
    </div>
  );
}
