import { notFound } from "next/navigation";
import { PlotForm } from "@/components/forms/plot-form";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { getPlot } from "@/features/plots/plot.service";
import { prisma } from "@/lib/prisma";

export default async function EditPlotPage({ params }: { params: Promise<{ plotId: string }> }) {
  const { plotId } = await params;
  const [plot, sites] = await Promise.all([
    getPlot(plotId),
    prisma.site.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  if (!plot) {
    notFound();
  }

  return (
    <div>
      <PageHeader title={`Edit plot ${plot.plotNumber}`} description="Update the property record." />
      <Card>
        <PlotForm
          plotId={plot.id}
          sites={sites}
          initialValues={{
            siteId: plot.siteId,
            plotNumber: plot.plotNumber,
            addressLine1: plot.addressLine1,
            addressLine2: plot.addressLine2 ?? "",
            town: plot.town ?? "",
            postcode: plot.postcode ?? "",
            propertyType: plot.propertyType ?? "",
            bedrooms: plot.bedrooms ?? undefined,
            legalCompletionDate: plot.legalCompletionDate ? plot.legalCompletionDate.toISOString().slice(0, 10) : "",
            handoverDate: plot.handoverDate ? plot.handoverDate.toISOString().slice(0, 10) : "",
            plotStatus: plot.plotStatus,
            completedFlag: plot.completedFlag,
            completionDate: plot.completionDate ? plot.completionDate.toISOString().slice(0, 10) : "",
          }}
        />
      </Card>
    </div>
  );
}
