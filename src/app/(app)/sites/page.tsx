import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/tables/data-table";
import { getSites } from "@/features/sites/site.service";

export default async function SitesPage() {
  const sites = await getSites();

  return (
    <div>
      <PageHeader title="Sites" description="Manage developments and review their linked plots." actions={<Link href="/sites/new"><Button>New site</Button></Link>} />
      <DataTable headers={["Name", "Code", "Region", "Status", "Plots", "Cases"]}>
        {sites.map((site) => (
          <tr key={site.id} className="border-t border-[var(--border)]">
            <td className="px-4 py-3">
              <Link className="font-medium hover:underline" href={`/sites/${site.id}`}>
                {site.name}
              </Link>
            </td>
            <td className="px-4 py-3">{site.code ?? "—"}</td>
            <td className="px-4 py-3">{site.region ?? "—"}</td>
            <td className="px-4 py-3">{site.status}</td>
            <td className="px-4 py-3">{site._count.plots}</td>
            <td className="px-4 py-3">{site._count.cases}</td>
          </tr>
        ))}
      </DataTable>
    </div>
  );
}
