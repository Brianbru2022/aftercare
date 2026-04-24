import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export function listContractors(where: Prisma.ContractorWhereInput = {}) {
  return prisma.contractor.findMany({
    where,
    orderBy: [{ isMainContractor: "desc" }, { name: "asc" }],
    include: { site: true, trade: true },
  });
}

export function getContractorById(id: string) {
  return prisma.contractor.findUnique({
    where: { id },
    include: { site: true, trade: true },
  });
}

export function createContractor(data: Prisma.ContractorCreateInput) {
  return prisma.contractor.create({
    data,
    include: { site: true, trade: true },
  });
}

export function updateContractor(id: string, data: Prisma.ContractorUpdateInput) {
  return prisma.contractor.update({
    where: { id },
    data,
    include: { site: true, trade: true },
  });
}
