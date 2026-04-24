"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

export function TaskFilters({
  regions,
  owners,
  search,
  region,
  ownerUserId,
  sort,
}: {
  regions: string[];
  owners: Array<{ id: string; name: string }>;
  search?: string;
  region?: string;
  ownerUserId?: string;
  sort?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(searchParams.toString());
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    router.push(`/contractors${next.toString() ? `?${next.toString()}` : ""}`);
  }

  return (
    <div className="grid gap-3 md:grid-cols-4">
      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">Search</label>
        <Input
          defaultValue={search ?? ""}
          placeholder="Reference, title, site, plot"
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              updateParam("search", (event.target as HTMLInputElement).value);
            }
          }}
          onBlur={(event) => updateParam("search", event.target.value)}
        />
      </div>
      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">Council area</label>
        <Select value={region ?? ""} onChange={(event) => updateParam("region", event.target.value)}>
          <option value="">All council areas</option>
          {regions.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">Owner</label>
        <Select value={ownerUserId ?? ""} onChange={(event) => updateParam("ownerUserId", event.target.value)}>
          <option value="">All owners</option>
          {owners.map((owner) => (
            <option key={owner.id} value={owner.id}>
              {owner.name}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">Sort</label>
        <Select value={sort ?? "lastActivity"} onChange={(event) => updateParam("sort", event.target.value)}>
          <option value="lastActivity">Last activity</option>
          <option value="nextAction">Next action due</option>
          <option value="severity">Severity</option>
          <option value="site">Development</option>
        </Select>
      </div>
    </div>
  );
}
