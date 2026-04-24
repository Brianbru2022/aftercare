import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/tables/data-table";
import { getPlots } from "@/features/plots/plot.service";

export default async function PlotsPage() {
  const plots = await getPlots({});

  return (
    <div>
      <PageHeader title="Plots" description="Track properties across every development." actions={<Link href="/plots/new"><Button>New plot</Button></Link>} />
      <DataTable headers={["Site", "Plot", "Address", "Status", "Completed", "Cases"]}>
        {plots.map((plot) => (
          <tr key={plot.id} className="border-t border-[var(--border)]">
            <td className="px-4 py-3">{plot.site.name}</td>
            <td className="px-4 py-3">
              <Link className="font-medium hover:underline" href={`/plots/${plot.id}`}>
                {plot.plotNumber}
              </Link>
            </td>
            <td className="px-4 py-3">{plot.addressLine1}</td>
            <td className="px-4 py-3">{plot.plotStatus}</td>
            <td className="px-4 py-3">{plot.completedFlag ? "Yes" : "No"}</td>
            <td className="px-4 py-3">{plot._count.cases}</td>
          </tr>
        ))}
      </DataTable>
    </div>
  );
}
