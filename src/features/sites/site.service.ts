import { PlotStatus, SiteStatus } from "@prisma/client";
import { AppError } from "@/features/shared/errors";
import { prisma } from "@/lib/prisma";
import { generatePlotNumbers } from "@/features/sites/plot-generator";
import * as repo from "@/features/sites/site.repository";

export async function getSites(search?: string, status?: SiteStatus) {
  return repo.listSites({
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { code: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
    ...(status ? { status } : {}),
  });
}

export async function getSite(id: string) {
  return repo.getSiteById(id);
}

export async function addSite(input: { name: string; code?: string; region?: string; status: SiteStatus }) {
  return repo.createSite(input);
}

function buildSiteCodeBase(name: string) {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const initials = words.map((word) => word[0]?.toUpperCase() ?? "").join("").slice(0, 4);
  if (initials.length >= 2) {
    return initials;
  }

  return name.replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 4) || "SITE";
}

async function generateUniqueSiteCode(name: string) {
  const base = buildSiteCodeBase(name);
  const matches = await prisma.site.findMany({
    where: {
      code: {
        startsWith: base,
      },
    },
    select: { code: true },
  });

  const existing = new Set(matches.map((item) => item.code).filter(Boolean));
  if (!existing.has(base)) {
    return base;
  }

  let suffix = 2;
  while (existing.has(`${base}${suffix}`)) {
    suffix += 1;
  }

  return `${base}${suffix}`;
}

export async function addSiteWithPlots(input: {
  name: string;
  region: string;
  plotSource: "MANUAL" | "AI_PLAN";
  generationGroups?: Array<{
    formatExample: string;
    quantity: number;
  }>;
}) {
  const code = await generateUniqueSiteCode(input.name);
  const plotNumbers =
    input.plotSource === "MANUAL"
      ? (input.generationGroups ?? []).flatMap((group) =>
          generatePlotNumbers({
            formatExample: group.formatExample,
            quantity: group.quantity,
          }),
        )
      : [];
  const normalized = plotNumbers.map((plotNumber) => plotNumber.trim().toUpperCase());
  const duplicates = normalized.filter((plotNumber, index) => normalized.indexOf(plotNumber) !== index);

  if (duplicates.length > 0) {
    throw new AppError(400, "DUPLICATE_PLOT_NUMBERS", "The generated plot numbers contain duplicates.", {
      duplicates: Array.from(new Set(duplicates)),
    });
  }

  return repo.createSiteWithPlots({
    name: input.name,
    code,
    region: input.region,
    status: SiteStatus.ACTIVE,
    plots: {
      create: [
        {
          plotNumber: "GENERAL",
          addressLine1: `${input.name} general site snagging`,
          plotStatus: PlotStatus.ACTIVE,
          completedFlag: false,
          isGeneralSitePlot: true,
        },
        ...plotNumbers.map((plotNumber) => ({
          plotNumber,
          addressLine1: `${input.name} ${plotNumber}`,
          plotStatus: PlotStatus.ACTIVE,
          completedFlag: false,
          isGeneralSitePlot: false,
        })),
      ],
    },
  });
}

export async function editSite(id: string, input: { name?: string; code?: string; region?: string; status?: SiteStatus }) {
  return repo.updateSite(id, input);
}

export async function deleteSiteDeep(siteId: string) {
  const site = await prisma.site.findUnique({ where: { id: siteId }, select: { id: true } });
  if (!site) {
    throw new AppError(404, "SITE_NOT_FOUND", "Site not found.");
  }

  const plots = await prisma.plot.findMany({
    where: { siteId },
    select: { id: true },
  });
  const plotIds = plots.map((plot) => plot.id);

  const cases = await prisma.case.findMany({
    where: { siteId },
    select: { id: true },
  });
  const caseIds = cases.map((item) => item.id);

  await prisma.$transaction(async (tx) => {
    if (caseIds.length > 0) {
      await tx.auditEvent.deleteMany({
        where: {
          OR: [{ caseId: { in: caseIds } }, { entityType: "CASE", entityId: { in: caseIds } }],
        },
      });
      await tx.caseEvent.deleteMany({ where: { caseId: { in: caseIds } } });
      await tx.caseStatusHistory.deleteMany({ where: { caseId: { in: caseIds } } });
      await tx.caseAssignment.deleteMany({ where: { caseId: { in: caseIds } } });
      await tx.appointment.deleteMany({ where: { caseId: { in: caseIds } } });
      await tx.cost.deleteMany({ where: { caseId: { in: caseIds } } });
      await tx.communication.deleteMany({ where: { caseId: { in: caseIds } } });
      await tx.document.deleteMany({ where: { caseId: { in: caseIds } } });
      await tx.case.deleteMany({ where: { id: { in: caseIds } } });
    }

    if (plotIds.length > 0) {
      await tx.auditEvent.deleteMany({ where: { entityType: "PLOT", entityId: { in: plotIds } } });
      await tx.communication.deleteMany({ where: { plotId: { in: plotIds } } });
      await tx.document.deleteMany({ where: { plotId: { in: plotIds } } });
      await tx.plot.deleteMany({ where: { id: { in: plotIds } } });
    }

    await tx.auditEvent.deleteMany({ where: { entityType: "SITE", entityId: siteId } });
    await tx.contractor.updateMany({
      where: { siteId },
      data: { siteId: null },
    });
    await tx.site.delete({ where: { id: siteId } });
  });

  return { success: true };
}
