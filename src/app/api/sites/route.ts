import { SiteStatus } from "@prisma/client";
import { NextRequest } from "next/server";
import { AppError } from "@/features/shared/errors";
import { fail, ok } from "@/features/shared/api-response";
import { siteSetupSchema } from "@/features/sites/site.schemas";
import { addSiteWithPlots, getSites } from "@/features/sites/site.service";

export async function GET(request: NextRequest) {
  const search = request.nextUrl.searchParams.get("search") ?? undefined;
  const status = request.nextUrl.searchParams.get("status") as SiteStatus | null;
  return ok(await getSites(search, status ?? undefined));
}

export async function POST(request: NextRequest) {
  try {
    const body = siteSetupSchema.parse(await request.json());
    return ok(await addSiteWithPlots(body), { status: 201 });
  } catch (error) {
    if (error instanceof AppError) {
      return fail(error.status, error.code, error.message, error.details);
    }
    throw error;
  }
}
