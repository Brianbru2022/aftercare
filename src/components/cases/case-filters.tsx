"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import { CaseStatus } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

export function CaseFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [status, setStatus] = useState(searchParams.get("status") ?? "");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams(searchParams.toString());

    if (search) {
      params.set("search", search);
    } else {
      params.delete("search");
    }

    if (status) {
      params.set("status", status);
    } else {
      params.delete("status");
    }

    router.push(`/cases?${params.toString()}`);
  }

  function clear() {
    setSearch("");
    setStatus("");
    router.push("/cases");
  }

  return (
    <form className="mb-6 grid gap-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 md:grid-cols-[1fr_220px_auto_auto]" onSubmit={onSubmit}>
      <Input placeholder="Search by reference, title, or plot" value={search} onChange={(event) => setSearch(event.target.value)} />
      <Select value={status} onChange={(event) => setStatus(event.target.value)}>
        <option value="">All statuses</option>
        {Object.values(CaseStatus).map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </Select>
      <Button type="submit">Apply</Button>
      <Button type="button" variant="secondary" onClick={clear}>
        Clear
      </Button>
    </form>
  );
}
