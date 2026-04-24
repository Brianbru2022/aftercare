import Link from "next/link";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

export function DocumentsList({
  items,
}: {
  items: Array<{
    id: string;
    fileName: string;
    storagePath: string;
    documentType: string;
    uploadedAt: Date;
    uploadedBy: { name: string };
  }>;
}) {
  if (items.length === 0) {
    return <p className="text-sm text-[var(--muted-foreground)]">No photos or documents uploaded yet.</p>;
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <Card key={item.id} className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <Link href={item.storagePath} target="_blank" className="font-medium hover:underline">
                {item.fileName}
              </Link>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                {item.documentType} • {item.uploadedBy.name}
              </p>
            </div>
            <p className="text-xs text-[var(--muted-foreground)]">{formatDate(item.uploadedAt)}</p>
          </div>
        </Card>
      ))}
    </div>
  );
}
