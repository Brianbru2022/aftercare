import { ReactNode } from "react";

export function DataTable({ headers, children }: { headers: string[]; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-[26px] border border-[var(--border)] bg-[var(--card-strong)] shadow-[var(--shadow-soft)] backdrop-blur-xl">
      <table className="min-w-full text-sm">
        <thead className="bg-[linear-gradient(180deg,rgba(255,255,255,0.88)_0%,rgba(225,235,243,0.94)_100%)] text-left">
          <tr>
            {headers.map((header) => (
              <th key={header} className="px-4 py-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--muted-foreground)]">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="[&_tr]:transition-colors [&_tr:hover]:bg-white/55 [&_td]:bg-transparent">{children}</tbody>
      </table>
    </div>
  );
}
