import { jsonError } from "@/lib/errors";
import { removeStored } from "@/lib/files";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { rejectDemoMutation } from "@/lib/demo";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!user) return jsonError("Sign in required.", 401);
  const { id } = await params;

  const resume = await prisma.resume.findFirst({
    where: { id, userId: user.id },
  });
  if (!resume) return jsonError("Resume not found.", 404);

  const analyses = await prisma.analysis.findMany({
    where: { resumeId: resume.id, userId: user.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      atsScore: true,
      jobMatchScore: true,
      createdAt: true,
    },
  });

  return Response.json({ resume, analyses });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireUser();
  if (!user) return jsonError("Sign in required.", 401);

  const blocked = rejectDemoMutation(user);
  if (blocked) return blocked;

  const { id } = await params;

  const resume = await prisma.resume.findFirst({
    where: { id, userId: user.id },
  });

  if (!resume) return jsonError("Resume not found.", 404);

  await prisma.resume.delete({ where: { id: resume.id } });
  await removeStored(resume.storedName);

  return Response.json({ ok: true });
}
