"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { ScoreRing, SkillList } from "@/components/Score";

const BREAKDOWN_MAX: Record<string, number> = {
  contact: 18,
  phone: 8,
  linkedin: 6,
  sections: 18,
  length: 16,
  skills: 20,
  keywords: 24,
};

type Job = {
  id?: string;
  title: string;
  company: string;
  location: string;
  level: string;
  summary: string;
  match_score: number;
  missing_skills?: string[];
};

type Analysis = {
  id: string;
  atsScore: number;
  atsBreakdown: Record<string, number>;
  jobMatchScore: number | null;
  matchedSkills: string[];
  missingSkills: string[];
  skills: string[];
  suggestions: string[];
  recommendedJobs: Job[];
  wordCount: number;
  createdAt: string;
  resumeId?: { id?: string; originalName?: string };
};

export default function AnalysisPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ analysis: Analysis }>(`/api/analyses/${id}`)
      .then((data) => setAnalysis(data.analysis))
      .catch((err) => setError(err.message));
  }, [id]);

  async function deleteReport() {
    if (!confirm("Delete this analysis report?")) return;
    try {
      await api(`/api/analyses/${id}`, { method: "DELETE" });
      const resumeId = analysis?.resumeId?.id;
      router.push(resumeId ? `/resumes/${resumeId}` : "/");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Delete failed");
    }
  }

  if (error) return <p className="text-clay">{error}</p>;
  if (!analysis) return <p className="text-ink/60">Loading report details…</p>;

  const breakdown = analysis.atsBreakdown || {};
  const resumeId = analysis.resumeId?.id;
  const resumeName = analysis.resumeId?.originalName || "Resume";

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href={`/resumes/${resumeId}`} className="text-sm font-medium text-moss hover:underline">
            ← Back to resume
          </Link>
          <h1 className="mt-2 font-display text-4xl">Analysis Report</h1>
          <p className="mt-1 text-sm text-ink/60">
            {resumeName} · {new Date(analysis.createdAt).toLocaleString()}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => window.print()}
            className="rounded-full border border-ink/20 bg-white px-4 py-2 text-xs font-medium text-ink/80 hover:border-moss hover:text-moss"
          >
            Print / Save PDF
          </button>
          <button
            onClick={deleteReport}
            className="rounded-full border border-clay/30 bg-clay/10 px-4 py-2 text-xs font-medium text-clay hover:bg-clay/20"
          >
            Delete Report
          </button>
        </div>
      </div>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl bg-white p-6 shadow-card">
          <ScoreRing score={analysis.atsScore} label="Overall ATS Score" />
          <h3 className="mt-8 font-display text-lg">Score Breakdown</h3>
          <div className="mt-4 space-y-3">
            {Object.entries(breakdown).map(([key, value]) => {
              const max = BREAKDOWN_MAX[key] || 20;
              const pct = Math.min(100, Math.round((Number(value) / max) * 100));
              return (
                <div key={key} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="capitalize text-ink/70">{key}</span>
                    <span className="text-ink/90">
                      {value} / {max} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-mist/80">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        pct >= 75 ? "bg-moss" : pct >= 50 ? "bg-amber-600" : "bg-clay"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
            <div className="mt-4 flex justify-between border-t border-ink/10 pt-3 text-xs text-ink/65">
              <span>Total Word Count</span>
              <span className="font-semibold text-ink">{analysis.wordCount} words</span>
            </div>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-card">
          <h2 className="font-display text-2xl">Job-Description Match</h2>
          {analysis.jobMatchScore == null ? (
            <div className="mt-6 rounded-2xl bg-mist/40 p-6 text-center text-sm text-ink/60">
              No target job description was provided for this run. Run another analysis with a job post to calculate
              skill match & missing requirements.
            </div>
          ) : (
            <>
              <div className="mt-4 flex items-baseline gap-3">
                <span className="font-display text-5xl font-medium text-moss">{analysis.jobMatchScore}%</span>
                <span className="text-sm text-ink/55">Skill Overlap Score</span>
              </div>
              <div className="mt-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink/50">
                  Matched Skills ({analysis.matchedSkills?.length || 0})
                </p>
                <div className="mt-2">
                  <SkillList skills={analysis.matchedSkills} />
                </div>
              </div>
              <div className="mt-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-clay">
                  Missing / Gap Skills ({analysis.missingSkills?.length || 0})
                </p>
                <div className="mt-2">
                  <SkillList skills={analysis.missingSkills} tone="clay" />
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      <section className="rounded-3xl bg-white p-6 shadow-card">
        <h2 className="font-display text-2xl">All Extracted Skills ({analysis.skills?.length || 0})</h2>
        <div className="mt-4">
          <SkillList skills={analysis.skills} />
        </div>
      </section>

      <section className="rounded-3xl bg-white p-6 shadow-card">
        <h2 className="font-display text-2xl">Actionable Recommendations</h2>
        <ol className="mt-4 space-y-3 text-sm leading-6 text-ink/85">
          {analysis.suggestions.map((tip, index) => (
            <li key={index} className="flex items-start gap-3 rounded-2xl bg-mist/30 p-4">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-moss/15 text-xs font-bold text-moss">
                {index + 1}
              </span>
              <span>{tip}</span>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="font-display text-2xl">Recommended Roles</h2>
        <p className="mt-1 text-xs text-ink/55">Positions matching your extracted skills profile</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {(analysis.recommendedJobs || []).map((job, index) => (
            <article key={job.id || index} className="rounded-3xl bg-white p-5 shadow-card transition hover:shadow-lg">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl">{job.title}</h3>
                  <p className="text-sm text-ink/55">
                    {job.company} · {job.location} · {job.level}
                  </p>
                </div>
                <span className="rounded-full bg-moss/10 px-3 py-1 text-xs font-semibold text-moss">
                  {job.match_score}% Match
                </span>
              </div>
              <p className="mt-3 text-sm leading-6 text-ink/70">{job.summary}</p>
              {job.missing_skills && job.missing_skills.length > 0 && (
                <p className="mt-3 text-xs text-clay">
                  <span className="font-semibold">Key Gaps:</span> {job.missing_skills.slice(0, 5).join(", ")}
                </p>
              )}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
