import { z } from "zod";
import { analyzeText } from "@/lib/ai";
import { jsonError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { rejectDemoMutation } from "@/lib/demo";

export const maxDuration = 60;

const schema = z.object({
  jobDescription: z.string().max(20_000).optional().default(""),
});

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!user) return jsonError("Sign in required.", 401);
  const blocked = rejectDemoMutation(user);
  if (blocked) return blocked;
  const { id } = await params;

  const resume = await prisma.resume.findFirst({ where: { id, userId: user.id } });
  if (!resume) return jsonError("Resume not found.", 404);

  const body = await request.json().catch(() => ({}));
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError("Invalid job description.");

  try {
    const result = await analyzeText(resume.parsedText, parsed.data.jobDescription.trim());
    const analysis = await prisma.analysis.create({
      data: {
        userId: user.id,
        resumeId: resume.id,
        jobDescription: parsed.data.jobDescription.trim(),
        skills: result.skills || [],
        atsScore: result.ats?.score ?? 0,
        atsBreakdown: result.ats?.breakdown || {},
        jobMatchScore: result.job_match?.score ?? null,
        matchedSkills: result.job_match?.matched_skills || [],
        missingSkills: result.missing_skills || [],
        suggestions: result.suggestions || [],
        recommendedJobs: result.recommended_jobs || [],
        wordCount: result.ats?.word_count ?? 0,
      },
    });
    return Response.json({ analysis }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Analysis failed.";
    return jsonError(message, 502);
  }
}
