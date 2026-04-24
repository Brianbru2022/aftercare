import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(value?: Date | string | null) {
  if (!value) {
    return "Not set";
  }

  const date = value instanceof Date ? value : new Date(value);
  return Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: date.getHours() || date.getMinutes() ? "short" : undefined,
  }).format(date);
}
