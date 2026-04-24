import { CaseSeverity, CaseStatus, NextActionType, PlotStatus, SiteStatus, UserRole } from "@prisma/client";

export const siteStatusOptions = Object.values(SiteStatus);
export const plotStatusOptions = Object.values(PlotStatus);
export const caseStatusOptions = Object.values(CaseStatus);
export const caseSeverityOptions = Object.values(CaseSeverity);
export const nextActionTypeOptions = Object.values(NextActionType);
export const userRoleOptions = Object.values(UserRole);
