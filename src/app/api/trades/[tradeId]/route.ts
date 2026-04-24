import { NextRequest } from "next/server";
import { tradeSchema } from "@/features/trades/trade.schemas";
import { editTrade, getTrade } from "@/features/trades/trade.service";
import { fail, ok } from "@/features/shared/api-response";

export async function GET(_: NextRequest, { params }: { params: Promise<{ tradeId: string }> }) {
  const { tradeId } = await params;
  const trade = await getTrade(tradeId);
  if (!trade) {
    return fail(404, "NOT_FOUND", "Trade not found.");
  }
  return ok(trade);
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ tradeId: string }> }) {
  const { tradeId } = await params;
  const body = tradeSchema.partial().parse(await request.json());
  return ok(await editTrade(tradeId, body));
}
