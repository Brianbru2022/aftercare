import { TimelineEventItem } from "@/components/timeline/timeline-event-item";

export function CaseTimeline({
  events,
}: {
  events: Array<{
    id: string;
    title: string;
    summary?: string | null;
    eventAt: Date;
    eventType: string;
    actorName: string;
  }>;
}) {
  if (events.length === 0) {
    return <p className="text-sm text-[var(--muted-foreground)]">No timeline activity yet.</p>;
  }

  return <div className="space-y-4">{events.map((event) => TimelineEventItem(event))}</div>;
}
