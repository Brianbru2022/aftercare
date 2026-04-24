"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { tradeSchema } from "@/features/trades/trade.schemas";

type Values = z.input<typeof tradeSchema>;

export function TradeForm({
  initialValues,
  tradeId,
}: {
  initialValues?: Partial<Values>;
  tradeId?: string;
}) {
  const router = useRouter();
  const form = useForm<Values>({
    resolver: zodResolver(tradeSchema),
    defaultValues: {
      name: "",
      activeFlag: true,
      ...initialValues,
    },
  });

  async function onSubmit(values: Values) {
    const response = await fetch(tradeId ? `/api/trades/${tradeId}` : "/api/trades", {
      method: tradeId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (response.ok) {
      router.push("/settings/trades");
      router.refresh();
    }
  }

  return (
    <form className="grid gap-4 md:grid-cols-2" onSubmit={form.handleSubmit(onSubmit)}>
      <div className="md:col-span-2">
        <label className="mb-2 block text-sm font-medium">Trade name</label>
        <Input {...form.register("name")} />
      </div>
      <div className="flex items-center gap-3 md:col-span-2">
        <input id="trade-active" type="checkbox" {...form.register("activeFlag")} />
        <label htmlFor="trade-active" className="text-sm font-medium">
          Active
        </label>
      </div>
      <div className="md:col-span-2">
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {tradeId ? "Save trade" : "Create trade"}
        </Button>
      </div>
    </form>
  );
}
