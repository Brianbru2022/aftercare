import { NextRequest } from "next/server";
import { tradeSchema } from "@/features/trades/trade.schemas";
import { addTrade, getTrades } from "@/features/trades/trade.service";
import { ok } from "@/features/shared/api-response";

export async function GET(request: NextRequest) {
  return ok(
    await getTrades({
      search: request.nextUrl.searchParams.get("search") ?? undefined,
      activeFlag: request.nextUrl.searchParams.get("activeFlag") ?? undefined,
    }),
  );
}

export async function POST(request: NextRequest) {
  const body = tradeSchema.parse(await request.json());
  return ok(await addTrade(body), { status: 201 });
}
