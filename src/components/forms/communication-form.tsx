"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CommunicationDirection, CommunicationTone, CommunicationType } from "@prisma/client";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createCommunicationSchema } from "@/features/cases/communication.schemas";

type Values = z.input<typeof createCommunicationSchema>;

export function CommunicationForm({ caseId }: { caseId: string }) {
  const router = useRouter();
  const form = useForm<Values>({
    resolver: zodResolver(createCommunicationSchema),
    defaultValues: {
      interactionType: CommunicationType.PHONE,
      direction: CommunicationDirection.OUTGOING,
      summary: "",
      detailNotes: "",
      followUpRequired: false,
      tone: CommunicationTone.NEUTRAL,
    },
  });

  async function onSubmit(values: Values) {
    const response = await fetch(`/api/cases/${caseId}/communications`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (response.ok) {
      form.reset({
        interactionType: CommunicationType.PHONE,
        direction: CommunicationDirection.OUTGOING,
        summary: "",
        detailNotes: "",
        followUpRequired: false,
        tone: CommunicationTone.NEUTRAL,
      });
      router.refresh();
    }
  }

  return (
    <form className="grid gap-4 md:grid-cols-2" onSubmit={form.handleSubmit(onSubmit)}>
      <div>
        <label className="mb-2 block text-sm font-medium">Interaction type</label>
        <Select {...form.register("interactionType")}>
          {Object.values(CommunicationType).map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Direction</label>
        <Select {...form.register("direction")}>
          {Object.values(CommunicationDirection).map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </Select>
      </div>
      <div className="md:col-span-2">
        <label className="mb-2 block text-sm font-medium">Summary</label>
        <Input {...form.register("summary")} />
      </div>
      <div className="md:col-span-2">
        <label className="mb-2 block text-sm font-medium">Detailed notes</label>
        <Textarea {...form.register("detailNotes")} />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Tone</label>
        <Select {...form.register("tone")}>
          {Object.values(CommunicationTone).map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Follow-up date</label>
        <Input type="date" {...form.register("followUpDate")} />
      </div>
      <div className="md:col-span-2 flex items-center gap-3">
        <input id="follow-up-required" type="checkbox" {...form.register("followUpRequired")} />
        <label htmlFor="follow-up-required" className="text-sm font-medium">
          Follow-up required
        </label>
      </div>
      <div className="md:col-span-2">
        <Button type="submit" disabled={form.formState.isSubmitting}>
          Log communication
        </Button>
      </div>
    </form>
  );
}
