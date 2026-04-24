"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Select } from "@/components/ui/select";

export function SitePlotSelector({
  siteId,
  selectedPlotId,
  options,
}: {
  siteId: string;
  selectedPlotId: string;
  options: Array<{ id: string; label: string }>;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <Select
      value={selectedPlotId}
      onChange={(event) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("plotId", event.target.value);
        router.push(`/sites/${siteId}?${params.toString()}`);
      }}
    >
      {options.map((option) => (
        <option key={option.id} value={option.id}>
          {option.label}
        </option>
      ))}
    </Select>
  );
}
