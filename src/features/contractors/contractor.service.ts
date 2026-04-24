import * as repo from "@/features/contractors/contractor.repository";

export async function getContractors(input?: { search?: string; trade?: string; activeFlag?: string }) {
  return repo.listContractors({
    ...(input?.activeFlag ? { activeFlag: input.activeFlag === "true" } : {}),
    ...(input?.trade ? { trade: { name: { contains: input.trade, mode: "insensitive" } } } : {}),
    ...(input?.search
      ? {
          OR: [
            { name: { contains: input.search, mode: "insensitive" } },
            { trade: { name: { contains: input.search, mode: "insensitive" } } },
            { contactName: { contains: input.search, mode: "insensitive" } },
            { contactEmail: { contains: input.search, mode: "insensitive" } },
          ],
        }
      : {}),
  });
}

export async function getContractor(id: string) {
  return repo.getContractorById(id);
}

export async function addContractor(input: {
  siteId?: string;
  tradeId: string;
  name: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  isMainContractor: boolean;
  activeFlag: boolean;
}) {
  return repo.createContractor({
    trade: { connect: { id: input.tradeId } },
    name: input.name,
    contactName: input.contactName,
    contactPhone: input.contactPhone,
    contactEmail: input.contactEmail,
    isMainContractor: input.isMainContractor,
    activeFlag: input.activeFlag,
    site: input.siteId ? { connect: { id: input.siteId } } : undefined,
  });
}

export async function editContractor(
  id: string,
  input: {
    siteId?: string;
    tradeId?: string;
    name?: string;
    contactName?: string;
    contactPhone?: string;
    contactEmail?: string;
    isMainContractor?: boolean;
    activeFlag?: boolean;
  },
) {
  return repo.updateContractor(id, {
    ...(input.tradeId !== undefined ? { trade: { connect: { id: input.tradeId } } } : {}),
    ...(input.name !== undefined ? { name: input.name } : {}),
    ...(input.contactName !== undefined ? { contactName: input.contactName } : {}),
    ...(input.contactPhone !== undefined ? { contactPhone: input.contactPhone } : {}),
    ...(input.contactEmail !== undefined ? { contactEmail: input.contactEmail } : {}),
    ...(input.isMainContractor !== undefined ? { isMainContractor: input.isMainContractor } : {}),
    ...(input.activeFlag !== undefined ? { activeFlag: input.activeFlag } : {}),
    ...(input.siteId !== undefined ? { site: input.siteId ? { connect: { id: input.siteId } } : { disconnect: true } } : {}),
  });
}
