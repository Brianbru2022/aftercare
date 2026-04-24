import { NextActionType } from "@prisma/client";

export const nextActionTypeLabels: Record<NextActionType, string> = {
  LOG_CASE: "Log case",
  ISSUE_DEFECT_NOTICE: "Issue defect notice",
  CALL_CUSTOMER: "Call customer",
  CHASE_CONTRACTOR: "Chase contractor",
  REVIEW_INTERNAL: "Review internal",
  ARRANGE_APPOINTMENT: "Arrange appointment",
  SITE_INSPECTION: "Site inspection",
  UPDATE_RECORD: "Update record",
  CLOSE_CASE: "Close case",
  OTHER: "Other",
};

export function getNextActionLabel(value?: NextActionType | string | null) {
  if (!value) {
    return "Not set";
  }

  return nextActionTypeLabels[value as NextActionType] ?? value.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
}
