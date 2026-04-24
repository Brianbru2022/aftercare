import * as repo from "@/features/trades/trade.repository";

export async function getTrades(input?: { search?: string; activeFlag?: string }) {
  return repo.listTrades({
    ...(input?.activeFlag ? { activeFlag: input.activeFlag === "true" } : {}),
    ...(input?.search ? { name: { contains: input.search, mode: "insensitive" } } : {}),
  });
}

export async function getTrade(id: string) {
  return repo.getTradeById(id);
}

export async function addTrade(input: { name: string; activeFlag: boolean }) {
  return repo.createTrade(input);
}

export async function editTrade(id: string, input: { name?: string; activeFlag?: boolean }) {
  return repo.updateTrade(id, {
    ...(input.name !== undefined ? { name: input.name } : {}),
    ...(input.activeFlag !== undefined ? { activeFlag: input.activeFlag } : {}),
  });
}
