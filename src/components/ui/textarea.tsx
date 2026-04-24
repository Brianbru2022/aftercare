import { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cn(
        "min-h-32 w-full rounded-[22px] border border-[var(--border)] bg-[linear-gradient(180deg,rgba(255,255,255,0.96)_0%,rgba(244,248,252,0.92)_100%)] px-4 py-3 text-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_8px_18px_rgba(20,33,43,0.04)] outline-none placeholder:text-[var(--muted-foreground)] focus:border-[var(--border-strong)] focus:shadow-[0_0_0_4px_rgba(24,78,119,0.08),inset_0_1px_0_rgba(255,255,255,0.95)]",
        props.className,
      )}
    />
  );
}
