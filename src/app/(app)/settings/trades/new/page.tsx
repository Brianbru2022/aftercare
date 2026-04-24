import { TradeForm } from "@/components/forms/trade-form";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";

export default function NewTradePage() {
  return (
    <div>
      <PageHeader title="New trade" description="Add a trade to the settings library." />
      <Card>
        <TradeForm />
      </Card>
    </div>
  );
}
