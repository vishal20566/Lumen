
import { jsonError } from "@/lib/errors";
import { downloadObject } from "@/lib/storage";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireUser();
  if (!user) return jsonError("Sign in required.", 401);

  const { id } = await params;

  const resume = await prisma.resume.findFirst({
    where: { id, userId: user.id },
    select: {
      storedName: true,
      originalName: true,
      mimeType: true,
    },
  });

  if (!resume) return jsonError("Resume not found.", 404);

  try {
    const result = await downloadObject(resume.storedName);

    if (!result.Body) {
      return jsonError("PDF file missing from storage.", 404);
    }

    return new Response(
      await result.Body.transformToWebStream(),
      {
        headers: {
          "Content-Type": resume.mimeType || "application/pdf",
          "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(resume.originalName)}`,
          "Cache-Control": "private, no-store",
          "X-Content-Type-Options": "nosniff",
        },
      }
    );
  } catch (error) {
    console.error("Resume download failed:", error);
    return jsonError("Could not retrieve resume from storage.", 404);
  }
}
