import { DocumentType } from "@prisma/client";
import { NextRequest } from "next/server";
import { getLocalActor } from "@/features/auth/local-actor";
import { createDocument } from "@/features/cases/case.service";
import { fail, ok } from "@/features/shared/api-response";
import { saveUploadedFile } from "@/lib/storage";

export async function POST(request: NextRequest, { params }: { params: Promise<{ caseId: string }> }) {
  const actor = await getLocalActor();
  const { caseId } = await params;
  const formData = await request.formData();
  const file = formData.get("file");
  const documentType = formData.get("documentType");

  if (!(file instanceof File)) {
    return fail(400, "INVALID_FILE", "A file is required.");
  }

  const normalizedType = documentType === DocumentType.DOCUMENT ? DocumentType.DOCUMENT : DocumentType.PHOTO;
  const saved = await saveUploadedFile(file, `cases/${caseId}`);

  return ok(
    await createDocument(caseId, {
      ...saved,
      documentType: normalizedType,
      actorUserId: actor.id,
    }),
    { status: 201 },
  );
}
