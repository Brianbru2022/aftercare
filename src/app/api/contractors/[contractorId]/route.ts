import { NextRequest } from "next/server";
import { contractorSchema } from "@/features/contractors/contractor.schemas";
import { editContractor, getContractor } from "@/features/contractors/contractor.service";
import { fail, ok } from "@/features/shared/api-response";

export async function GET(_: NextRequest, { params }: { params: Promise<{ contractorId: string }> }) {
  const { contractorId } = await params;
  const contractor = await getContractor(contractorId);
  if (!contractor) {
    return fail(404, "NOT_FOUND", "Contractor not found.");
  }
  return ok(contractor);
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ contractorId: string }> }) {
  const { contractorId } = await params;
  const body = contractorSchema.partial().parse(await request.json());
  return ok(await editContractor(contractorId, body));
}
