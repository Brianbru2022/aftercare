import { CaseEvent } from "@prisma/client";

export function mapTimelineEvent(event: CaseEvent & { actorUser: { name: string } | null }) {
  return {
    id: event.id,
    title: event.title,
    summary: event.summary,
    eventAt: event.eventAt,
    eventType: event.eventType,
    actorName: event.actorUser?.name ?? "System",
  };
}
