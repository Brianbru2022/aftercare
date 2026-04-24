import { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={cn(
        "h-10 w-full rounded-md border border-[var(--border)] bg-white px-3 text-sm shadow-none outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[rgba(11,125,128,0.12)]",
        props.className,
      )}
    />
  );
}
