"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { contractorSchema } from "@/features/contractors/contractor.schemas";

type Values = z.input<typeof contractorSchema>;

export function ContractorForm({
  trades,
  initialValues,
  contractorId,
}: {
  trades: Array<{ id: string; name: string }>;
  initialValues?: Partial<Values>;
  contractorId?: string;
}) {
  const router = useRouter();
  const form = useForm<Values>({
    resolver: zodResolver(contractorSchema),
    defaultValues: {
      tradeId: trades[0]?.id ?? "",
      name: "",
      contactName: "",
      contactPhone: "",
      contactEmail: "",
      isMainContractor: false,
      activeFlag: true,
      ...initialValues,
    },
  });
  const isMainContractor = useWatch({ control: form.control, name: "isMainContractor" });
  const activeFlag = useWatch({ control: form.control, name: "activeFlag" });

  async function onSubmit(values: Values) {
    const response = await fetch(contractorId ? `/api/contractors/${contractorId}` : "/api/contractors", {
      method: contractorId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (response.ok) {
      router.push("/contractors/library");
      router.refresh();
    }
  }

  return (
    <form className="grid gap-4 md:grid-cols-2" onSubmit={form.handleSubmit(onSubmit)}>
      <div>
        <label className="mb-2 block text-sm font-medium">Trade</label>
        <Select {...form.register("tradeId")}>
          <option value="">Select a trade</option>
          {trades.map((trade) => (
            <option key={trade.id} value={trade.id}>
              {trade.name}
            </option>
          ))}
        </Select>
      </div>
      <div className="md:col-span-2">
        <label className="mb-2 block text-sm font-medium">Contractor name</label>
        <Input {...form.register("name")} />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Contact name</label>
        <Input {...form.register("contactName")} />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Contact telephone</label>
        <Input {...form.register("contactPhone")} />
      </div>
      <div className="md:col-span-2">
        <label className="mb-2 block text-sm font-medium">Contact email</label>
        <Input type="email" {...form.register("contactEmail")} />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Contractor type</label>
        <Select value={isMainContractor ? "true" : "false"} onChange={(event) => form.setValue("isMainContractor", event.target.value === "true", { shouldDirty: true })}>
          <option value="false">Subcontractor</option>
          <option value="true">Main contractor</option>
        </Select>
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Status</label>
        <Select value={activeFlag ? "true" : "false"} onChange={(event) => form.setValue("activeFlag", event.target.value === "true", { shouldDirty: true })}>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </Select>
      </div>
      <div className="md:col-span-2">
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {contractorId ? "Save contractor" : "Create contractor"}
        </Button>
      </div>
    </form>
  );
}
