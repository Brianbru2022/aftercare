import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export function listPlots(where: Prisma.PlotWhereInput = {}) {
  return prisma.plot.findMany({
    where,
    orderBy: [{ site: { name: "asc" } }, { plotNumber: "asc" }],
    include: {
      site: true,
      _count: { select: { cases: true } },
    },
  });
}

export function getPlotById(id: string) {
  return prisma.plot.findUnique({
    where: { id },
    include: {
      site: true,
      cases: {
        orderBy: { createdAt: "desc" },
      },
    },
  });
}

export function createPlot(data: Prisma.PlotCreateInput) {
  return prisma.plot.create({ data });
}

export function updatePlot(id: string, data: Prisma.PlotUpdateInput) {
  return prisma.plot.update({
    where: { id },
    data,
  });
}
