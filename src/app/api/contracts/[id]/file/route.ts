import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { readStoredFile } from "@/lib/storage";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const contract = await prisma.contract.findUnique({ where: { id } });
  if (!contract || !contract.filePath) {
    return NextResponse.json({ error: "No file for this contract" }, { status: 404 });
  }

  const bytes = await readStoredFile(contract.filePath);
  return new NextResponse(new Uint8Array(bytes), {
    headers: {
      "content-type": contract.fileType || "application/octet-stream",
      "content-disposition": `attachment; filename="${(contract.fileName ?? "contract").replace(/"/g, "")}"`,
    },
  });
}
