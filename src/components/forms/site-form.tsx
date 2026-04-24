"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { SiteStatus } from "@prisma/client";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { siteSchema } from "@/features/sites/site.schemas";

type Values = z.input<typeof siteSchema>;

export function SiteForm({
  initialValues,
  siteId,
}: {
  initialValues?: Partial<Values>;
  siteId?: string;
}) {
  const router = useRouter();
  const form = useForm<Values>({
    resolver: zodResolver(siteSchema),
    defaultValues: { name: "", code: "", region: "", status: SiteStatus.ACTIVE, ...initialValues },
  });

  async function onSubmit(values: Values) {
    const response = await fetch(siteId ? `/api/sites/${siteId}` : "/api/sites", {
      method: siteId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (response.ok) {
      router.push(siteId ? `/sites/${siteId}` : "/sites");
      router.refresh();
    }
  }

  return (
    <form className="grid gap-4 md:grid-cols-2" onSubmit={form.handleSubmit(onSubmit)}>
      <div className="md:col-span-2">
        <label className="mb-2 block text-sm font-medium">Name</label>
        <Input {...form.register("name")} />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Code</label>
        <Input {...form.register("code")} />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Region</label>
        <Input {...form.register("region")} />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Status</label>
        <Select {...form.register("status")}>
          {Object.values(SiteStatus).map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </Select>
      </div>
      <div className="md:col-span-2">
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {siteId ? "Save site" : "Create site"}
        </Button>
      </div>
    </form>
  );
}
