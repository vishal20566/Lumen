import { createReadStream } from "node:fs";
import { access } from "node:fs/promises";
import { Readable } from "node:stream";
import { jsonError } from "@/lib/errors";
import { storedPath } from "@/lib/files";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!user) return jsonError("Sign in required.", 401);
  const { id } = await params;

  const resume = await prisma.resume.findFirst({
    where: { id, userId: user.id },
    select: { storedName: true, originalName: true, mimeType: true },
  });
  if (!resume) return jsonError("Resume not found.", 404);

  const filePath = storedPath(resume.storedName);
  try {
    await access(filePath);
  } catch {
    return jsonError("PDF file missing from storage.", 404);
  }

  const stream = Readable.toWeb(createReadStream(filePath)) as ReadableStream;
  return new Response(stream, {
    headers: {
      "Content-Type": resume.mimeType || "application/pdf",
      "Content-Disposition": `inline; filename="${encodeURIComponent(resume.originalName)}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
