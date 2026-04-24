import { CaseSeverity, CaseStatus } from "@prisma/client";

function formatEnumLabel(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export const caseSeverityLabels: Record<CaseSeverity, string> = {
  LOW: formatEnumLabel("LOW"),
  MEDIUM: formatEnumLabel("MEDIUM"),
  HIGH: formatEnumLabel("HIGH"),
  URGENT: formatEnumLabel("URGENT"),
};

export const caseStatusLabels: Record<CaseStatus, string> = {
  NEW: formatEnumLabel("NEW"),
  TRIAGE: formatEnumLabel("TRIAGE"),
  IN_PROGRESS: formatEnumLabel("IN_PROGRESS"),
  AWAITING_CONTRACTOR: formatEnumLabel("AWAITING_CONTRACTOR"),
  AWAITING_CUSTOMER: formatEnumLabel("AWAITING_CUSTOMER"),
  COMPLETED: formatEnumLabel("COMPLETED"),
  CLOSED: formatEnumLabel("CLOSED"),
  REOPENED: formatEnumLabel("REOPENED"),
};
