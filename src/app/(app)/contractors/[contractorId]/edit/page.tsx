import { notFound } from "next/navigation";
import { ContractorForm } from "@/components/forms/contractor-form";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { getContractor } from "@/features/contractors/contractor.service";
import { prisma } from "@/lib/prisma";

export default async function EditContractorPage({ params }: { params: Promise<{ contractorId: string }> }) {
  const { contractorId } = await params;
  const [contractor, trades] = await Promise.all([
    getContractor(contractorId),
    prisma.trade.findMany({ where: { activeFlag: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  if (!contractor) {
    notFound();
  }

  return (
    <div>
      <PageHeader title={`Edit ${contractor.name}`} description="Maintain contractor library details." />
      <Card>
        <ContractorForm
          contractorId={contractor.id}
          trades={trades}
          initialValues={{
            tradeId: contractor.tradeId,
            name: contractor.name,
            contactName: contractor.contactName,
            contactPhone: contractor.contactPhone,
            contactEmail: contractor.contactEmail,
            isMainContractor: contractor.isMainContractor,
            activeFlag: contractor.activeFlag,
          }}
        />
      </Card>
    </div>
  );
}
