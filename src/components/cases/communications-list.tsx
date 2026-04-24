import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

export function CommunicationsList({
  items,
}: {
  items: Array<{
    id: string;
    interactionType: string;
    direction: string;
    summary: string;
    detailNotes: string;
    tone: string;
    interactionAt: Date;
    followUpRequired: boolean;
    followUpDate: Date | null;
    staffUser: { name: string };
  }>;
}) {
  if (items.length === 0) {
    return <p className="text-sm text-[var(--muted-foreground)]">No communications logged yet.</p>;
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <Card key={item.id} className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-medium">{item.summary}</p>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                {item.interactionType} • {item.direction} • {item.tone} • {item.staffUser.name}
              </p>
            </div>
            <p className="text-xs text-[var(--muted-foreground)]">{formatDate(item.interactionAt)}</p>
          </div>
          <p className="mt-3 whitespace-pre-wrap text-sm text-[var(--muted-foreground)]">{item.detailNotes}</p>
          {item.followUpRequired ? (
            <p className="mt-3 text-xs text-[var(--foreground)]">Follow-up due: {formatDate(item.followUpDate)}</p>
          ) : null}
        </Card>
      ))}
    </div>
  );
}
