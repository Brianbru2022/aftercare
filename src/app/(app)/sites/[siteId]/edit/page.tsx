import { notFound } from "next/navigation";
import { SiteForm } from "@/components/forms/site-form";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { getSite } from "@/features/sites/site.service";

export default async function EditSitePage({ params }: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await params;
  const site = await getSite(siteId);

  if (!site) {
    notFound();
  }

  return (
    <div>
      <PageHeader title={`Edit ${site.name}`} description="Update the core development record." />
      <Card>
        <SiteForm
          siteId={site.id}
          initialValues={{
            name: site.name,
            code: site.code ?? "",
            region: site.region ?? "",
            status: site.status,
          }}
        />
      </Card>
    </div>
  );
}
