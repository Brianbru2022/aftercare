import { NextRequest } from "next/server";
import { fail, ok } from "@/features/shared/api-response";
import { prisma } from "@/lib/prisma";
import { saveUploadedFile } from "@/lib/storage";

export async function POST(request: NextRequest, { params }: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await params;
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return fail(400, "INVALID_FILE", "A site plan image file is required.");
  }

  const existing = await prisma.site.findUnique({ where: { id: siteId }, select: { id: true } });
  if (!existing) {
    return fail(404, "NOT_FOUND", "Site not found.");
  }

  const saved = await saveUploadedFile(file, `sites/${siteId}`);
  const site = await prisma.site.update({
    where: { id: siteId },
    data: {
      planImagePath: saved.storagePath,
      planImageMimeType: saved.mimeType,
      planImageUploadedAt: new Date(),
    },
  });

  return ok(site);
}
