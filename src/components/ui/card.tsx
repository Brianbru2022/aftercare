import { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-5 shadow-[var(--shadow-soft)]",
        className,
      )}
      {...props}
    />
  );
}
