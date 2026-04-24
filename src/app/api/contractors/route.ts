import { NextRequest } from "next/server";
import { contractorSchema } from "@/features/contractors/contractor.schemas";
import { addContractor, getContractors } from "@/features/contractors/contractor.service";
import { ok } from "@/features/shared/api-response";

export async function GET(request: NextRequest) {
  return ok(
    await getContractors({
      search: request.nextUrl.searchParams.get("search") ?? undefined,
      trade: request.nextUrl.searchParams.get("trade") ?? undefined,
      activeFlag: request.nextUrl.searchParams.get("activeFlag") ?? undefined,
    }),
  );
}

export async function POST(request: NextRequest) {
  const body = contractorSchema.parse(await request.json());
  return ok(await addContractor(body), { status: 201 });
}
