import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export function listSites(where: Prisma.SiteWhereInput = {}) {
  return prisma.site.findMany({
    where,
    orderBy: { name: "asc" },
    include: {
      _count: { select: { plots: true, cases: true } },
      plots: {
        where: { isGeneralSitePlot: false },
        select: { id: true },
      },
    },
  });
}

export function getSiteById(id: string) {
  return prisma.site.findUnique({
    where: { id },
    include: {
      plots: {
        orderBy: [{ isGeneralSitePlot: "desc" }, { plotNumber: "asc" }],
        include: {
          _count: { select: { cases: true } },
          cases: {
            orderBy: [{ lastActivityDate: "desc" }, { createdAt: "desc" }],
            include: { ownerUser: true },
          },
        },
      },
      _count: { select: { cases: true } },
    },
  });
}

export function createSite(data: Prisma.SiteCreateInput) {
  return prisma.site.create({ data });
}

export function createSiteWithPlots(data: Prisma.SiteCreateInput) {
  return prisma.site.create({
    data,
    include: {
      plots: {
        orderBy: { plotNumber: "asc" },
      },
      _count: { select: { plots: true, cases: true } },
    },
  });
}

export function updateSite(id: string, data: Prisma.SiteUpdateInput) {
  return prisma.site.update({
    where: { id },
    data,
  });
}
