import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { deleteStoredFile, saveUploadedFile } from "@/lib/storage";
import { extractTextFromFile } from "@/lib/extractText";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const contract = await prisma.contract.findUnique({ where: { id } });
  if (!contract) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ contract });
}

function str(formData: FormData, key: string): string | undefined {
  const v = formData.get(key);
  return typeof v === "string" && v.trim() !== "" ? v.trim() : undefined;
}

function optionalDate(formData: FormData, key: string): Date | null | undefined {
  if (!formData.has(key)) return undefined;
  const v = str(formData, key);
  if (!v) return null;
  const d = new Date(v);
  return isNaN(d.getTime()) ? null : d;
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const existing = await prisma.contract.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const formData = await req.formData();
  const title = str(formData, "title");

  const noticeDaysRaw = str(formData, "noticeDays");
  const valueRaw = str(formData, "value");

  let fileFields: {
    filePath?: string;
    fileName?: string;
    fileType?: string;
    extractedText?: string;
  } = {};

  const file = formData.get("file");
  if (file && file instanceof File && file.size > 0) {
    if (existing.filePath) await deleteStoredFile(existing.filePath);
    const bytes = Buffer.from(await file.arrayBuffer());
    const extractedText = await extractTextFromFile(bytes, file.name);
    const { filePath, fileName } = await saveUploadedFile(existing.id, file.name, bytes);
    fileFields = {
      filePath,
      fileName,
      fileType: file.type || file.name.split(".").pop(),
      extractedText,
    };
  }

  const contract = await prisma.contract.update({
    where: { id },
    data: {
      title: title ?? existing.title,
      counterparty: str(formData, "counterparty") ?? null,
      category: str(formData, "category") ?? null,
      tags: str(formData, "tags") ?? null,
      status: str(formData, "status") ?? existing.status,
      startDate: optionalDate(formData, "startDate"),
      endDate: optionalDate(formData, "endDate"),
      renewalDate: optionalDate(formData, "renewalDate"),
      noticeDays: noticeDaysRaw ? parseInt(noticeDaysRaw, 10) : null,
      autoRenew: formData.get("autoRenew") === "true",
      value: valueRaw ? parseFloat(valueRaw) : null,
      currency: str(formData, "currency") ?? null,
      notes: str(formData, "notes") ?? null,
      ...fileFields,
    },
  });

  return NextResponse.json({ contract });
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const existing = await prisma.contract.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (existing.filePath) await deleteStoredFile(existing.filePath);
  await prisma.contract.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
