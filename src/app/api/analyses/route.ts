import { jsonError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export async function GET() {
  const user = await requireUser();
  if (!user) return jsonError("Sign in required.", 401);

  const analyses = await prisma.analysis.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      resume: { select: { id: true, originalName: true } },
    },
  });

  return Response.json({
    analyses: analyses.map((item) => ({
      ...item,
      resumeId: item.resume,
    })),
  });
}
