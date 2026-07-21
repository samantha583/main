import mammoth from "mammoth";

export async function extractTextFromFile(
  bytes: Buffer,
  fileName: string,
): Promise<string> {
  const ext = fileName.split(".").pop()?.toLowerCase();

  try {
    if (ext === "pdf") {
      const { PDFParse } = await import("pdf-parse");
      const parser = new PDFParse({ data: bytes });
      try {
        const result = await parser.getText();
        return result.text ?? "";
      } finally {
        await parser.destroy();
      }
    }
    if (ext === "docx") {
      const result = await mammoth.extractRawText({ buffer: bytes });
      return result.value ?? "";
    }
    if (ext === "txt" || ext === "md") {
      return bytes.toString("utf-8");
    }
  } catch (err) {
    console.error(`Failed to extract text from ${fileName}:`, err);
    return "";
  }

  return "";
}
