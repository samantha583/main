import { NextRequest, NextResponse } from "next/server";
import { extractTextFromFile } from "@/lib/extractText";
import { extractContractInfo } from "@/lib/ai/extract";

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const file = formData.get("file");

  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const extractedText = await extractTextFromFile(bytes, file.name);
  const fallbackTitle = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");
  const suggestions = await extractContractInfo(extractedText, fallbackTitle);

  return NextResponse.json({ extractedText, suggestions });
}
