import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

export function TimelineEventItem(event: {
  id: string;
  title: string;
  summary?: string | null;
  eventAt: Date;
  eventType: string;
  actorName: string;
}) {
  return (
    <Card key={event.id} className="relative pl-6">
      <div className="absolute left-2 top-7 h-2 w-2 rounded-full bg-[var(--accent)]" />
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-medium">{event.title}</p>
          {event.summary ? <p className="mt-1 text-sm text-[var(--muted-foreground)]">{event.summary}</p> : null}
          <p className="mt-3 text-xs text-[var(--muted-foreground)]">
            {event.actorName} • {formatDate(event.eventAt)}
          </p>
        </div>
        <Badge>{event.eventType}</Badge>
      </div>
    </Card>
  );
}
