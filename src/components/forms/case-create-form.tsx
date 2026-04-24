"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CaseSeverity, CaseStatus } from "@prisma/client";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { caseSeverityLabels, caseStatusLabels } from "@/features/cases/case-form-labels";
import { createCaseSchema } from "@/features/cases/case.schemas";

type Values = z.input<typeof createCaseSchema>;

export function CaseCreateForm({
  plots,
  users,
  initialPlotId,
}: {
  plots: Array<{
    id: string;
    plotNumber: string;
    addressLine1: string;
    isGeneralSitePlot: boolean;
    clientName: string | null;
    clientEmail: string | null;
    clientPhone: string | null;
    movedInDate: Date | null;
    site: { name: string };
    _count: { cases: number };
  }>;
  users: Array<{ id: string; name: string }>;
  initialPlotId?: string;
}) {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const form = useForm<Values>({
    resolver: zodResolver(createCaseSchema),
    defaultValues: {
      plotId: initialPlotId ?? plots[0]?.id ?? "",
      title: "",
      description: "",
      severity: CaseSeverity.MEDIUM,
      status: CaseStatus.NEW,
      reportedDate: new Date().toISOString().slice(0, 10),
      clientName: "",
      clientEmail: "",
      clientPhone: "",
      movedInDate: "",
    },
  });

  const selectedPlotId = useWatch({ control: form.control, name: "plotId" });
  const selectedPlot = useMemo(() => plots.find((plot) => plot.id === selectedPlotId) ?? plots[0], [plots, selectedPlotId]);
  const requiresClientDetails = Boolean(selectedPlot && !selectedPlot.isGeneralSitePlot && selectedPlot._count.cases === 0);

  async function onSubmit(values: Values) {
    setSubmitError(null);
    const response = await fetch("/api/cases", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (response.ok) {
      const payload = (await response.json()) as { data: { id: string } };
      router.push(`/cases/${payload.data.id}`);
      router.refresh();
      return;
    }

    const payload = (await response.json().catch(() => null)) as { error?: { message?: string } } | null;
    setSubmitError(payload?.error?.message ?? "Unable to create the case.");
  }

  return (
    <form className="grid gap-4 md:grid-cols-2" onSubmit={form.handleSubmit(onSubmit)}>
      <div className="md:col-span-2">
        <label className="mb-2 block text-sm font-medium">Plot</label>
        <Select {...form.register("plotId")}>
          {plots.map((plot) => (
            <option key={plot.id} value={plot.id}>
              {plot.site.name} - {plot.isGeneralSitePlot ? "General site snagging" : `Plot ${plot.plotNumber}`} - {plot.addressLine1}
            </option>
          ))}
        </Select>
      </div>

      {requiresClientDetails ? (
        <div className="md:col-span-2 rounded-[18px] border border-[rgba(11,125,128,0.14)] bg-[rgba(11,125,128,0.05)] p-5">
          <div className="flex items-center gap-3">
            <span className="inline-flex rounded-full bg-white px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--primary)] shadow-[0_6px_14px_rgba(10,24,38,0.06)]">
              First defect
            </span>
            <h3 className="text-lg font-semibold tracking-[-0.03em]">Client details required for this plot</h3>
          </div>
          <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
            This is the first defect logged for {selectedPlot?.plotNumber}. Capture the homeowner contact details and move-in date before creating the case.
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium">Client name</label>
              <Input {...form.register("clientName")} placeholder="Client full name" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium">Client email</label>
              <Input type="email" {...form.register("clientEmail")} placeholder="name@example.com" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium">Client phone number</label>
              <Input {...form.register("clientPhone")} placeholder="Telephone number" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium">Date moved in</label>
              <Input type="date" {...form.register("movedInDate")} />
            </div>
          </div>
        </div>
      ) : null}

      <div className="md:col-span-2">
        <label className="mb-2 block text-sm font-medium">Title</label>
        <Input {...form.register("title")} />
      </div>
      <div className="md:col-span-2">
        <label className="mb-2 block text-sm font-medium">Description</label>
        <Textarea {...form.register("description")} />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Severity</label>
        <Select {...form.register("severity")}>
          {Object.values(CaseSeverity).map((severity) => (
            <option key={severity} value={severity}>
              {caseSeverityLabels[severity]}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Status</label>
        <Select {...form.register("status")}>
          {Object.values(CaseStatus).map((status) => (
            <option key={status} value={status}>
              {caseStatusLabels[status]}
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
      <div className="md:col-span-2">
        {submitError ? <p className="mb-3 text-sm font-medium text-[var(--danger)]">{submitError}</p> : null}
        <Button type="submit" disabled={form.formState.isSubmitting}>
          Create case
        </Button>
      </div>
    </form>
  );
}
