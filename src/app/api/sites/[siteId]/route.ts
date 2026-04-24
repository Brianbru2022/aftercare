import { NextRequest } from "next/server";
import { AppError } from "@/features/shared/errors";
import { siteSchema } from "@/features/sites/site.schemas";
import { deleteSiteDeep, editSite, getSite } from "@/features/sites/site.service";
import { fail, ok } from "@/features/shared/api-response";

export async function GET(_: NextRequest, { params }: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await params;
  const site = await getSite(siteId);
  if (!site) {
    return fail(404, "NOT_FOUND", "Site not found.");
  }
  return ok(site);
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await params;
  const body = siteSchema.partial().parse(await request.json());
  const site = await editSite(siteId, body);
  return ok(site);
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ siteId: string }> }) {
  try {
    const { siteId } = await params;
    return ok(await deleteSiteDeep(siteId));
  } catch (error) {
    if (error instanceof AppError) {
      return fail(error.status, error.code, error.message, error.details);
    }
    throw error;
  }
}
