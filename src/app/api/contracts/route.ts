import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { saveUploadedFile } from "@/lib/storage";
import { extractTextFromFile } from "@/lib/extractText";
import { buildSearchWhere } from "@/lib/search";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") ?? "";
  const contracts = await prisma.contract.findMany({
    where: buildSearchWhere(q),
    orderBy: { updatedAt: "desc" },
  });
  return NextResponse.json({ contracts });
}

function str(formData: FormData, key: string): string | undefined {
  const v = formData.get(key);
  return typeof v === "string" && v.trim() !== "" ? v.trim() : undefined;
}

function optionalDate(formData: FormData, key: string): Date | undefined {
  const v = str(formData, key);
  if (!v) return undefined;
  const d = new Date(v);
  return isNaN(d.getTime()) ? undefined : d;
}

export async function POST(req: NextRequest) {
  const formData = await req.formData();

  const title = str(formData, "title");
  if (!title) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }

  const noticeDaysRaw = str(formData, "noticeDays");
  const valueRaw = str(formData, "value");

  const contract = await prisma.contract.create({
    data: {
      title,
      counterparty: str(formData, "counterparty"),
      category: str(formData, "category"),
      tags: str(formData, "tags"),
      status: str(formData, "status") ?? "active",
      startDate: optionalDate(formData, "startDate"),
      endDate: optionalDate(formData, "endDate"),
      renewalDate: optionalDate(formData, "renewalDate"),
      noticeDays: noticeDaysRaw ? parseInt(noticeDaysRaw, 10) : undefined,
      autoRenew: formData.get("autoRenew") === "true",
      value: valueRaw ? parseFloat(valueRaw) : undefined,
      currency: str(formData, "currency"),
      notes: str(formData, "notes"),
      extractedText: str(formData, "extractedText"),
      aiExtracted: formData.get("aiExtracted") === "true",
    },
  });

  const file = formData.get("file");
  if (file && file instanceof File && file.size > 0) {
    const bytes = Buffer.from(await file.arrayBuffer());
    const existingText = str(formData, "extractedText");
    const extractedText = existingText ?? (await extractTextFromFile(bytes, file.name));
    const { filePath, fileName } = await saveUploadedFile(contract.id, file.name, bytes);

    const updated = await prisma.contract.update({
      where: { id: contract.id },
      data: {
        filePath,
        fileName,
        fileType: file.type || file.name.split(".").pop(),
        extractedText,
      },
    });
    return NextResponse.json({ contract: updated }, { status: 201 });
  }

  return NextResponse.json({ contract }, { status: 201 });
}
