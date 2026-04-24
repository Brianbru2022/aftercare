import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export function listTrades(where: Prisma.TradeWhereInput = {}) {
  return prisma.trade.findMany({
    where,
    orderBy: { name: "asc" },
    include: {
      _count: { select: { contractors: true } },
    },
  });
}

export function getTradeById(id: string) {
  return prisma.trade.findUnique({
    where: { id },
    include: {
      _count: { select: { contractors: true } },
    },
  });
}

export function createTrade(data: Prisma.TradeCreateInput) {
  return prisma.trade.create({
    data,
    include: {
      _count: { select: { contractors: true } },
    },
  });
}

export function updateTrade(id: string, data: Prisma.TradeUpdateInput) {
  return prisma.trade.update({
    where: { id },
    data,
    include: {
      _count: { select: { contractors: true } },
    },
  });
}
