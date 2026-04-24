"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { PlotStatus } from "@prisma/client";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { plotSchema } from "@/features/plots/plot.schemas";

type Values = z.input<typeof plotSchema>;

export function PlotForm({
  sites,
  initialValues,
  plotId,
}: {
  sites: Array<{ id: string; name: string }>;
  initialValues?: Partial<Values>;
  plotId?: string;
}) {
  const router = useRouter();
  const form = useForm<Values>({
    resolver: zodResolver(plotSchema),
    defaultValues: {
      siteId: sites[0]?.id ?? "",
      plotNumber: "",
      addressLine1: "",
      addressLine2: "",
      town: "",
      postcode: "",
      propertyType: "",
      plotStatus: PlotStatus.ACTIVE,
      completedFlag: false,
      ...initialValues,
    },
  });

  async function onSubmit(values: Values) {
    const response = await fetch(plotId ? `/api/plots/${plotId}` : "/api/plots", {
      method: plotId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (response.ok) {
      router.push(plotId ? `/plots/${plotId}` : "/plots");
      router.refresh();
    }
  }

  return (
    <form className="grid gap-4 md:grid-cols-2" onSubmit={form.handleSubmit(onSubmit)}>
      <div>
        <label className="mb-2 block text-sm font-medium">Site</label>
        <Select {...form.register("siteId")}>
          {sites.map((site) => (
            <option key={site.id} value={site.id}>
              {site.name}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Plot number</label>
        <Input {...form.register("plotNumber")} />
      </div>
      <div className="md:col-span-2">
        <label className="mb-2 block text-sm font-medium">Address line 1</label>
        <Input {...form.register("addressLine1")} />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Town</label>
        <Input {...form.register("town")} />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Postcode</label>
        <Input {...form.register("postcode")} />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Property type</label>
        <Input {...form.register("propertyType")} />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Status</label>
        <Select {...form.register("plotStatus")}>
          {Object.values(PlotStatus).map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </Select>
      </div>
      <div className="md:col-span-2">
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {plotId ? "Save plot" : "Create plot"}
        </Button>
      </div>
    </form>
  );
}
