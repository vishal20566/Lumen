import { parsePdf } from "@/lib/ai";
import { jsonError } from "@/lib/errors";
import { removeStored, savePdf } from "@/lib/files";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { rejectDemoMutation } from "@/lib/demo";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET() {
  const user = await requireUser();
  if (!user) return jsonError("Sign in required.", 401);

  const resumes = await prisma.resume.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      originalName: true,
      size: true,
      createdAt: true,
    },
  });
  return Response.json({ resumes });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return jsonError("Sign in required.", 401);
  const blocked = rejectDemoMutation(user);
  if (blocked) return blocked;
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return jsonError("Upload a PDF resume.");
  }

  try {
    const saved = await savePdf(file);
    try {
      const parsedText = await parsePdf(saved.buffer, file.name);
      const resume = await prisma.resume.create({
        data: {
          userId: user.id,
          originalName: file.name,
          storedName: saved.storedName,
          mimeType: file.type || "application/pdf",
          size: saved.size,
          parsedText,
        },
      });
      return Response.json({ resume }, { status: 201 });
    } catch (err) {
      await removeStored(saved.storedName);
      throw err;
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not parse resume.";
    return jsonError(message, 422);
  }
}
