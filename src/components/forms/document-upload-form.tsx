"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";

export function DocumentUploadForm({ caseId }: { caseId: string }) {
  const router = useRouter();
  const [documentType, setDocumentType] = useState<"PHOTO" | "DOCUMENT">("PHOTO");
  const [file, setFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      return;
    }

    setIsSubmitting(true);
    const formData = new FormData();
    formData.set("documentType", documentType);
    formData.set("file", file);

    const response = await fetch(`/api/cases/${caseId}/documents`, {
      method: "POST",
      body: formData,
    });

    setIsSubmitting(false);
    if (response.ok) {
      setFile(null);
      router.refresh();
    }
  }

  return (
    <form className="grid gap-4 md:grid-cols-[220px_1fr_auto]" onSubmit={onSubmit}>
      <Select value={documentType} onChange={(event) => setDocumentType(event.target.value as "PHOTO" | "DOCUMENT")}>
        <option value="PHOTO">PHOTO</option>
        <option value="DOCUMENT">DOCUMENT</option>
      </Select>
      <input
        type="file"
        onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        className="block w-full rounded-md border border-[var(--border)] bg-white px-3 py-2 text-sm"
      />
      <Button type="submit" disabled={!file || isSubmitting}>
        {isSubmitting ? "Uploading..." : "Upload"}
      </Button>
    </form>
  );
}
