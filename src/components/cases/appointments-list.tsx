import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

export function AppointmentsList({
  items,
}: {
  items: Array<{
    id: string;
    status: string;
    targetAttendanceDate: Date | null;
    agreedDate: Date | null;
    timeWindow: string | null;
    attendedFlag: boolean | null;
    accessNotes: string | null;
    outcomeNotes: string | null;
    createdAt: Date;
  }>;
}) {
  if (items.length === 0) {
    return <p className="text-sm text-[var(--muted-foreground)]">No appointments recorded yet.</p>;
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <Card key={item.id} className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-medium">{item.status}</p>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                Target: {formatDate(item.targetAttendanceDate)} • Agreed: {formatDate(item.agreedDate)}
              </p>
            </div>
            <p className="text-xs text-[var(--muted-foreground)]">{formatDate(item.createdAt)}</p>
          </div>
          <p className="mt-3 text-sm text-[var(--muted-foreground)]">
            Window: {item.timeWindow ?? "Not set"} • Attended: {item.attendedFlag === null ? "Unknown" : item.attendedFlag ? "Yes" : "No"}
          </p>
          {item.accessNotes ? <p className="mt-2 text-sm text-[var(--muted-foreground)]">Access: {item.accessNotes}</p> : null}
          {item.outcomeNotes ? <p className="mt-2 text-sm text-[var(--muted-foreground)]">Outcome: {item.outcomeNotes}</p> : null}
        </Card>
      ))}
    </div>
  );
}
