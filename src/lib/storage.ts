import { mkdir, writeFile, unlink, readFile } from "fs/promises";
import path from "path";
import { put, del } from "@vercel/blob";

const UPLOAD_DIR = path.join(process.cwd(), "data", "uploads");

/**
 * Uses Vercel Blob when deployed (BLOB_READ_WRITE_TOKEN is set automatically
 * by Vercel once Blob storage is connected to the project). Falls back to
 * local disk storage for local development, since a deployed serverless app
 * can't persist files to its own disk between requests.
 */
const useBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN);

export async function saveUploadedFile(
  contractId: string,
  originalName: string,
  bytes: Buffer,
): Promise<{ filePath: string; fileName: string }> {
  const safeName = originalName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storedName = `${contractId}-${safeName}`;

  if (useBlob) {
    const blob = await put(storedName, bytes, {
      access: "public",
      addRandomSuffix: false,
    });
    return { filePath: blob.url, fileName: originalName };
  }

  await mkdir(UPLOAD_DIR, { recursive: true });
  const fullPath = path.join(UPLOAD_DIR, storedName);
  await writeFile(fullPath, bytes);
  return { filePath: storedName, fileName: originalName };
}

export async function readStoredFile(filePath: string): Promise<Buffer> {
  if (filePath.startsWith("http://") || filePath.startsWith("https://")) {
    const res = await fetch(filePath);
    if (!res.ok) throw new Error(`Failed to fetch stored file: ${res.status}`);
    return Buffer.from(await res.arrayBuffer());
  }

  const safe = path.basename(filePath);
  return readFile(path.join(UPLOAD_DIR, safe));
}

export async function deleteStoredFile(filePath: string): Promise<void> {
  if (filePath.startsWith("http://") || filePath.startsWith("https://")) {
    try {
      await del(filePath);
    } catch {
      // already deleted or unreachable; nothing more we can do
    }
    return;
  }

  const safe = path.basename(filePath);
  try {
    await unlink(path.join(UPLOAD_DIR, safe));
  } catch {
    // file already gone; nothing to clean up
  }
}
