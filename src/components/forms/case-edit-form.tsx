"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CaseSeverity, CaseStatus } from "@prisma/client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { caseSeverityLabels, caseStatusLabels } from "@/features/cases/case-form-labels";
import { updateCaseSchema } from "@/features/cases/case.schemas";

type Values = z.input<typeof updateCaseSchema>;

export function CaseEditForm({
  item,
  users,
}: {
  item: {
    id: string;
    title: string;
    description: string;
    severity: CaseSeverity;
    status: CaseStatus;
    ownerUserId: string | null;
    reportedDate: Date;
  };
  users: Array<{ id: string; name: string }>;
}) {
  const router = useRouter();
  const [saved, setSaved] = useState<string | null>(null);
  const form = useForm<Values>({
    resolver: zodResolver(updateCaseSchema),
    defaultValues: {
      title: item.title,
      description: item.description,
      severity: item.severity,
      status: item.status,
      ownerUserId: item.ownerUserId,
      reportedDate: item.reportedDate ? item.reportedDate.toISOString().slice(0, 10) : undefined,
    },
  });

  async function onSubmit(values: Values) {
    setSaved(null);
    const response = await fetch(`/api/cases/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (response.ok) {
      setSaved("Saved");
      router.refresh();
    }
  }

  return (
    <form className="grid gap-4" onSubmit={form.handleSubmit(onSubmit)}>
      <div>
        <label className="mb-2 block text-sm font-medium">Title</label>
        <Input {...form.register("title")} />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Description</label>
        <Textarea {...form.register("description")} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium">Severity</label>
          <Select {...form.register("severity")}>
            {Object.values(CaseSeverity).map((value) => (
              <option key={value} value={value}>
                {caseSeverityLabels[value]}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium">Status</label>
          <Select {...form.register("status")}>
            {Object.values(CaseStatus).map((value) => (
              <option key={value} value={value}>
                {caseStatusLabels[value]}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium">Owner</label>
          <Select {...form.register("ownerUserId")}>
            <option value="">Unassigned</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium">Log date</label>
          <Input type="date" {...form.register("reportedDate")} />
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "Saving..." : "Save changes"}
        </Button>
        {saved ? <span className="text-sm text-[var(--muted-foreground)]">{saved}</span> : null}
      </div>
    </form>
  );
}
