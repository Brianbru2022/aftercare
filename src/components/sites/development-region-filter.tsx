"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Select } from "@/components/ui/select";

export function DevelopmentRegionFilter({
  regions,
  value,
}: {
  regions: string[];
  value?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <div className="w-full max-w-[300px]">
      <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">Council area</label>
      <Select
        value={value ?? ""}
        onChange={(event) => {
          const next = new URLSearchParams(searchParams.toString());
          if (event.target.value) {
            next.set("region", event.target.value);
          } else {
            next.delete("region");
          }
          router.push(`/cases${next.toString() ? `?${next.toString()}` : ""}`);
        }}
      >
        <option value="">All council areas</option>
        {regions.map((region) => (
          <option key={region} value={region}>
            {region}
          </option>
        ))}
      </Select>
    </div>
  );
}
