import { PageHeader } from "@/components/layout/page-header";
import { PlotForm } from "@/components/forms/plot-form";
import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";

export default async function NewPlotPage() {
  const sites = await prisma.site.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });

  return (
    <div>
      <PageHeader title="New plot" description="Create a property record within a site." />
      <Card>
        <PlotForm sites={sites} />
      </Card>
    </div>
  );
}
