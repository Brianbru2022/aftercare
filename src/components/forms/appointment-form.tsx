"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AppointmentStatus, AppointmentWindow } from "@prisma/client";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createAppointmentSchema } from "@/features/cases/appointment.schemas";

type Values = z.input<typeof createAppointmentSchema>;

export function AppointmentForm({ caseId }: { caseId: string }) {
  const router = useRouter();
  const form = useForm<Values>({
    resolver: zodResolver(createAppointmentSchema),
    defaultValues: {
      status: AppointmentStatus.NOT_ARRANGED,
    },
  });

  async function onSubmit(values: Values) {
    const response = await fetch(`/api/cases/${caseId}/appointments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (response.ok) {
      form.reset({ status: AppointmentStatus.NOT_ARRANGED });
      router.refresh();
    }
  }

  return (
    <form className="grid gap-4 md:grid-cols-2" onSubmit={form.handleSubmit(onSubmit)}>
      <div>
        <label className="mb-2 block text-sm font-medium">Target attendance date</label>
        <Input type="date" {...form.register("targetAttendanceDate")} />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Agreed appointment date</label>
        <Input type="date" {...form.register("agreedDate")} />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Time window</label>
        <Select {...form.register("timeWindow")}>
          <option value="">Not set</option>
          {Object.values(AppointmentWindow).map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Status</label>
        <Select {...form.register("status")}>
          {Object.values(AppointmentStatus).map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </Select>
      </div>
      <div className="md:col-span-2 flex items-center gap-3">
        <input id="attended-flag" type="checkbox" {...form.register("attendedFlag")} />
        <label htmlFor="attended-flag" className="text-sm font-medium">
          Appointment attended
        </label>
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Access notes</label>
        <Textarea {...form.register("accessNotes")} />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium">Outcome notes</label>
        <Textarea {...form.register("outcomeNotes")} />
      </div>
      <div className="md:col-span-2">
        <Button type="submit" disabled={form.formState.isSubmitting}>
          Log appointment
        </Button>
      </div>
    </form>
  );
}
