import { mkdir, writeFile, unlink, readFile } from "fs/promises";
import path from "path";

const UPLOAD_DIR = path.join(process.cwd(), "data", "uploads");

export async function saveUploadedFile(
  contractId: string,
  originalName: string,
  bytes: Buffer,
): Promise<{ filePath: string; fileName: string }> {
  await mkdir(UPLOAD_DIR, { recursive: true });
  const safeName = originalName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storedName = `${contractId}-${safeName}`;
  const fullPath = path.join(UPLOAD_DIR, storedName);
  await writeFile(fullPath, bytes);
  return { filePath: storedName, fileName: originalName };
}

export async function readStoredFile(filePath: string): Promise<Buffer> {
  const safe = path.basename(filePath);
  return readFile(path.join(UPLOAD_DIR, safe));
}

export async function deleteStoredFile(filePath: string): Promise<void> {
  const safe = path.basename(filePath);
  try {
    await unlink(path.join(UPLOAD_DIR, safe));
  } catch {
    // file already gone; nothing to clean up
  }
}
