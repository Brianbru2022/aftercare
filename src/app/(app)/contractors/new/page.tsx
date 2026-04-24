import { ContractorForm } from "@/components/forms/contractor-form";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";

export default async function NewContractorPage() {
  const trades = await prisma.trade.findMany({
    where: { activeFlag: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div>
      <PageHeader title="New contractor" description="Add a subcontractor or main contractor to the library." />
      <Card>
        <ContractorForm trades={trades} />
      </Card>
    </div>
  );
}
