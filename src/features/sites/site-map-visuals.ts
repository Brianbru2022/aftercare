type PlotCaseSummary = {
  status: string;
  severity?: string | null;
  nextActionDueDate?: string | Date | null;
};

export type SiteMapDefectState = "CLEAR" | "OPEN" | "ATTENTION";

export const siteMapDefectStateMeta: Record<
  SiteMapDefectState,
  {
    label: string;
    ringClass: string;
    dotClass: string;
    pulseClass: string;
  }
> = {
  CLEAR: {
    label: "No open defects",
    ringClass: "ring-[rgba(29,160,94,0.95)]",
    dotClass: "bg-[rgba(29,160,94,0.95)]",
    pulseClass: "",
  },
  OPEN: {
    label: "Open defects",
    ringClass: "ring-[rgba(230,145,32,0.96)]",
    dotClass: "bg-[rgba(230,145,32,0.96)]",
    pulseClass: "bg-[rgba(230,145,32,0.28)]",
  },
  ATTENTION: {
    label: "Urgent / overdue defects",
    ringClass: "ring-[rgba(225,49,56,0.96)]",
    dotClass: "bg-[rgba(225,49,56,0.96)]",
    pulseClass: "bg-[rgba(225,49,56,0.3)]",
  },
};

export function deriveSiteMapDefectState(cases: PlotCaseSummary[]) {
  const openCases = cases.filter((item) => item.status !== "CLOSED" && item.status !== "COMPLETED");

  if (openCases.length === 0) {
    return "CLEAR" as const;
  }

  const now = Date.now();
  const needsAttention = openCases.some((item) => {
    if (item.status === "REOPENED" || item.severity === "URGENT") {
      return true;
    }

    if (!item.nextActionDueDate) {
      return false;
    }

    return new Date(item.nextActionDueDate).getTime() < now;
  });

  return needsAttention ? ("ATTENTION" as const) : ("OPEN" as const);
}
