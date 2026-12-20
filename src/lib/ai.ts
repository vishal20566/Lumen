import { env } from "@/lib/env";
import { aiErrorMessage } from "@/lib/errors";

export type AnalysisResult = {
  skills: string[];
  ats?: {
    score?: number;
    breakdown?: Record<string, number>;
    word_count?: number;
  };
  job_match?: {
    score?: number;
    matched_skills?: string[];
    missing_skills?: string[];
  } | null;
  missing_skills?: string[];
  suggestions?: string[];
  recommended_jobs?: unknown;
};

export async function parsePdf(data: Buffer, originalName: string): Promise<string> {
  const form = new FormData();
  form.append("file", new Blob([new Uint8Array(data)], { type: "application/pdf" }), originalName);

  const res = await fetch(`${env().aiServiceUrl}/parse`, {
    method: "POST",
    body: form,
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(aiErrorMessage(body, "PDF parsing failed."));
  }
  return body.text as string;
}

export async function analyzeText(text: string, jobDescription: string): Promise<AnalysisResult> {
  const res = await fetch(`${env().aiServiceUrl}/analyze-text`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text,
      job_description: jobDescription || null,
    }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(aiErrorMessage(body, "Analysis failed."));
  }
  return body as AnalysisResult;
}
