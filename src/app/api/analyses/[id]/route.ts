import { jsonError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { rejectDemoMutation } from "@/lib/demo";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!user) return jsonError("Sign in required.", 401);
  const { id } = await params;

  const analysis = await prisma.analysis.findFirst({
    where: { id, userId: user.id },
    include: { resume: { select: { id: true, originalName: true } } },
  });
  if (!analysis) return jsonError("Analysis not found.", 404);

  return Response.json({
    analysis: {
      ...analysis,
      resumeId: analysis.resume,
    },
  });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!user) return jsonError("Sign in required.", 401);
  const blocked = rejectDemoMutation(user);
  if (blocked) return blocked;
  const { id } = await params;

  const analysis = await prisma.analysis.findFirst({ where: { id, userId: user.id } });
  if (!analysis) return jsonError("Analysis not found.", 404);

  await prisma.analysis.delete({ where: { id: analysis.id } });
  return Response.json({ ok: true });
}
