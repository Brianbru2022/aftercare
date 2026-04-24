import { mkdir, writeFile } from "fs/promises";
import path from "path";

const uploadsRoot = path.join(process.cwd(), "public", "uploads");

export async function saveUploadedFile(file: File, folder = "cases") {
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "-")}`;
  const directory = path.join(uploadsRoot, folder);

  await mkdir(directory, { recursive: true });

  const fullPath = path.join(directory, safeName);
  await writeFile(fullPath, buffer);

  return {
    fileName: file.name,
    storagePath: `/uploads/${folder}/${safeName}`,
    fileSize: file.size,
    mimeType: file.type || "application/octet-stream",
  };
}
