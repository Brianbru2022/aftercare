"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { useState, type ClipboardEvent, type ChangeEvent } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { generatePlotNumbers } from "@/features/sites/plot-generator";
import { SCOTTISH_COUNCIL_REGIONS } from "@/features/sites/scottish-regions";
import { siteSetupSchema } from "@/features/sites/site.schemas";

type Values = z.input<typeof siteSetupSchema>;
type GenerationGroup = NonNullable<Values["generationGroups"]>[number];

export function SiteSetupForm() {
  const router = useRouter();
  const [planFile, setPlanFile] = useState<File | null>(null);
  const form = useForm<Values>({
    resolver: zodResolver(siteSetupSchema),
    defaultValues: {
      name: "",
      region: SCOTTISH_COUNCIL_REGIONS[0],
      plotSource: "MANUAL",
      generationGroups: [
        { formatExample: "Plot", quantity: 10 },
        { formatExample: "A", quantity: 3 },
      ],
    },
  });
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "generationGroups",
  });
  const generationGroups = useWatch({
    control: form.control,
    name: "generationGroups",
  });
  const plotSource = useWatch({
    control: form.control,
    name: "plotSource",
  });
  const usingPlanAsSource = plotSource === "AI_PLAN";

  const preview = (generationGroups ?? []).flatMap((group: GenerationGroup) =>
    generatePlotNumbers({
      formatExample: group?.formatExample || "Plot",
      quantity: Math.min(Math.max(Number(group?.quantity) || 1, 1), 8),
    }),
  );
  const totalPlots = (generationGroups ?? []).reduce((sum: number, group: GenerationGroup) => sum + (Number(group?.quantity) || 0), 0);

  async function onSubmit(values: Values) {
    const response = await fetch("/api/sites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (response.ok) {
      const payload = (await response.json()) as { data: { id: string } };
      let destination = `/sites/${payload.data.id}`;
      if (planFile) {
        const formData = new FormData();
        formData.append("file", planFile);
        await fetch(`/api/sites/${payload.data.id}/plan`, {
          method: "POST",
          body: formData,
        });
        await fetch(`/api/sites/${payload.data.id}/plan/bootstrap`, {
          method: "POST",
        });
      }
      router.push(destination);
      router.refresh();
    }
  }

  function onPlanFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setPlanFile(file);
    if (file) {
      form.setValue("plotSource", "AI_PLAN", { shouldDirty: true, shouldValidate: true });
      form.clearErrors("generationGroups");
    }
  }

  function onPlanPaste(event: ClipboardEvent<HTMLDivElement>) {
    const item = Array.from(event.clipboardData.items).find((entry) => entry.type.startsWith("image/"));
    const file = item?.getAsFile() ?? null;
    if (file) {
      event.preventDefault();
      setPlanFile(file);
      form.setValue("plotSource", "AI_PLAN", { shouldDirty: true, shouldValidate: true });
      form.clearErrors("generationGroups");
    }
  }

  return (
    <form className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]" onSubmit={form.handleSubmit(onSubmit)}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <label className="mb-2 block text-sm font-medium">Development name</label>
          <Input {...form.register("name")} placeholder="Rosebank View" />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium">Region</label>
          <Select {...form.register("region")}>
            {SCOTTISH_COUNCIL_REGIONS.map((region) => (
              <option key={region} value={region}>
                {region}
              </option>
            ))}
          </Select>
        </div>
        <div className="rounded-[20px] border border-dashed border-white/50 bg-white/35 px-4 py-4 text-sm leading-6 text-[var(--muted-foreground)]">
          Site code is generated automatically when the development is created, with duplicate-safe numbering.
        </div>

        <div className="md:col-span-2 pt-2">
          <h2 className="text-lg font-semibold">Plot source</h2>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            Choose whether the plot list comes from a site plan drawing or from manual plot batch generation.
          </p>
        </div>

        <div className="md:col-span-2 rounded-[22px] border border-white/40 bg-white/45 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.72)]" onPaste={onPlanPaste} tabIndex={0}>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium">Source mode</label>
              <Select
                value={plotSource}
                onChange={(event) => {
                  const nextValue = event.target.value as "MANUAL" | "AI_PLAN";
                  form.setValue("plotSource", nextValue, { shouldValidate: true, shouldDirty: true });
                  if (nextValue === "AI_PLAN") {
                    form.clearErrors("generationGroups");
                  }
                }}
              >
                <option value="MANUAL">Manual plot setup</option>
                <option value="AI_PLAN">Use site plan as source of truth</option>
              </Select>
            </div>
          </div>
          <label className="block text-sm font-medium">Site plan for AI plot import</label>
          <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
            Upload a site plan image, or paste one into this panel. When using the site plan as the source of truth, the AI will create the
            plot records, plot numbers, and house types from the drawing.
          </p>
          <Input className="mt-3" type="file" accept="image/*" onChange={onPlanFileChange} />
          {planFile ? <p className="mt-3 text-sm text-[var(--muted-foreground)]">Selected plan: {planFile.name}</p> : null}
        </div>

        {!usingPlanAsSource ? (
          <>
            <div className="md:col-span-2 pt-2">
              <h2 className="text-lg font-semibold">Plot generation</h2>
              <p className="mt-2 text-sm text-[var(--muted-foreground)]">
                Add one or more plot batches. This lets you mix numbering styles on the same development.
              </p>
            </div>

            <div className="md:col-span-2 space-y-4">
              {fields.map((field, index) => (
                <div key={field.id} className="rounded-[22px] border border-white/40 bg-white/45 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.72)]">
                  <div className="grid gap-4 md:grid-cols-[1fr_180px_auto]">
                    <div>
                      <label className="mb-2 block text-sm font-medium">Format example</label>
                      <Input {...form.register(`generationGroups.${index}.formatExample`)} placeholder="Plot or P or A1 or 1A" />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium">Quantity</label>
                      <Input type="number" min={1} max={500} {...form.register(`generationGroups.${index}.quantity`, { valueAsNumber: true })} />
                    </div>
                    <div className="flex items-end">
                      <Button type="button" variant="ghost" className="w-full" onClick={() => remove(index)} disabled={fields.length === 1}>
                        Remove
                      </Button>
                    </div>
                  </div>
                  <p className="mt-3 text-xs text-[var(--muted-foreground)]">
                    Examples: `P` becomes P1, P2. `Plot` becomes Plot 1, Plot 2. `A1` becomes A1, A2. `1A` becomes 1A, 1B.
                  </p>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="md:col-span-2 rounded-[22px] border border-white/40 bg-white/45 p-4 text-sm leading-6 text-[var(--muted-foreground)] shadow-[inset_0_1px_0_rgba(255,255,255,0.72)]">
            Manual plot batch generation is hidden because the uploaded plan drawing will become the source of truth for plot numbers and
            house types.
          </div>
        )}

        <div className="md:col-span-2 flex flex-wrap gap-3 pt-1">
          {!usingPlanAsSource ? (
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                append({
                  formatExample: "",
                  quantity: 1,
                })
              }
            >
              Add another plot batch
            </Button>
          ) : null}
          <Button type="submit" disabled={form.formState.isSubmitting || (usingPlanAsSource && !planFile)}>
            {usingPlanAsSource ? "Create site from plan" : "Create site and plots"}
          </Button>
        </div>
      </div>

      <div className="rounded-[24px] border border-white/35 bg-white/45 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--muted-foreground)]">Preview</p>
        <h3 className="mt-3 text-xl font-semibold tracking-[-0.03em]">
          {usingPlanAsSource ? "AI plan import" : "Generated plot numbers"}
        </h3>
        {usingPlanAsSource ? (
          <>
            <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
              The uploaded drawing will be analyzed by AI after the site is created. The detected plot numbers and house types will become
              the source of truth for the development, alongside the general site snagging area.
            </p>
            <p className="mt-3 text-sm font-medium text-[var(--foreground)]">
              {planFile ? "Plan ready for AI extraction." : "Add a site plan to continue with AI import."}
            </p>
          </>
        ) : (
          <>
            <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
              These plots will be created immediately, alongside a general site snagging option for non-plot defects.
            </p>
            <p className="mt-3 text-sm font-medium text-[var(--foreground)]">Total plots to create: {totalPlots}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {preview.map((plotNumber: string, index: number) => (
                <span
                  key={`${plotNumber}-${index}`}
                  className="inline-flex items-center rounded-full border border-white/55 bg-white/72 px-3 py-1 text-sm font-medium text-[var(--foreground)]"
                >
                  {plotNumber}
                </span>
              ))}
              {totalPlots > preview.length ? (
                <span className="inline-flex items-center rounded-full border border-dashed border-white/50 px-3 py-1 text-sm text-[var(--muted-foreground)]">
                  +{totalPlots - preview.length} more
                </span>
              ) : null}
            </div>
          </>
        )}
      </div>
    </form>
  );
}
