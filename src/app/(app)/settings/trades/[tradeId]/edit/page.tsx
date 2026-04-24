import { notFound } from "next/navigation";
import { TradeForm } from "@/components/forms/trade-form";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { getTrade } from "@/features/trades/trade.service";

export default async function EditTradePage({ params }: { params: Promise<{ tradeId: string }> }) {
  const { tradeId } = await params;
  const trade = await getTrade(tradeId);

  if (!trade) {
    notFound();
  }

  return (
    <div>
      <PageHeader title={`Edit ${trade.name}`} description="Update a trade in the settings library." />
      <Card>
        <TradeForm tradeId={trade.id} initialValues={{ name: trade.name, activeFlag: trade.activeFlag }} />
      </Card>
    </div>
  );
}
