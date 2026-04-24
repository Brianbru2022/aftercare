import { ReactNode } from "react";

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4 rounded-[10px] border border-[var(--border)] bg-white px-5 py-5 shadow-[var(--shadow-soft)]">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--muted-foreground)]">Aftercare Workspace</p>
        <h1 className="mt-1 text-[30px] font-semibold tracking-[-0.03em]">{title}</h1>
        {description ? <p className="mt-1 max-w-2xl text-sm leading-6 text-[var(--muted-foreground)]">{description}</p> : null}
      </div>
      {actions}
    </div>
  );
}
