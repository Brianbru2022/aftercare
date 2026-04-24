import { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
};

const variants: Record<NonNullable<Props["variant"]>, string> = {
  primary:
    "border border-[rgba(9,113,117,0.25)] bg-[var(--primary)] text-[var(--primary-foreground)] shadow-[0_8px_18px_rgba(11,125,128,0.18)] hover:bg-[var(--accent)]",
  secondary:
    "border border-[var(--border)] bg-white text-[var(--foreground)] shadow-[0_3px_10px_rgba(20,33,43,0.04)] hover:border-[var(--border-strong)] hover:bg-[var(--muted)]",
  ghost:
    "border border-transparent bg-transparent text-[var(--foreground)] hover:border-[var(--border)] hover:bg-[var(--muted)]",
  danger:
    "border border-[rgba(164,61,70,0.25)] bg-[var(--danger)] text-white shadow-[0_8px_18px_rgba(164,61,70,0.16)] hover:bg-[rgba(164,61,70,0.92)]",
};

export function Button({ className, variant = "primary", ...props }: Props) {
  return (
    <button
      className={cn(
        "inline-flex h-10 items-center justify-center rounded-md px-4 text-sm font-semibold tracking-[0.01em] transition duration-150 disabled:cursor-not-allowed disabled:opacity-50",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
