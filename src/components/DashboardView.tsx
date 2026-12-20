"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { api } from "@/lib/api";
import { ScoreRing } from "@/components/Score";

type Resume = { id: string; originalName: string };
type Analysis = {
  id: string;
  atsScore: number;
  jobMatchScore: number | null;
  createdAt: string;
  resumeId?: { originalName?: string };
};

export function DashboardView() {
  const { data } = useSession();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api<{ resumes: Resume[] }>("/api/resumes"), api<{ analyses: Analysis[] }>("/api/analyses")])
      .then(([r, a]) => {
        setResumes(r.resumes);
        setAnalyses(a.analyses);
      })
      .catch((err) => setError(err.message));
  }, []);

  const latest = analyses[0];
  const avg =
    analyses.length === 0
      ? 0
      : Math.round(analyses.reduce((sum, item) => sum + item.atsScore, 0) / analyses.length);

  async function deleteAnalysis(analysisId: string) {
    if (!confirm("Delete this analysis report?")) return;
    try {
      await api(`/api/analyses/${analysisId}`, { method: "DELETE" });
      setAnalyses(analyses.filter((a) => a.id !== analysisId));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Delete failed");
    }
  }

  const firstName = data?.user?.name?.split(" ")[0] || "there";

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-moss">Dashboard</p>
          <h1 className="mt-2 font-display text-4xl">Hello, {firstName}</h1>
          <p className="mt-2 max-w-xl text-ink/65">
            Upload a PDF, extract skills, score ATS readiness, and match against a job description.
          </p>
        </div>
        <Link href="/upload" className="rounded-full bg-moss px-5 py-3 text-sm text-white transition hover:bg-moss/90">
          Upload resume
        </Link>
      </div>

      {error && <p className="text-clay">{error}</p>}

      <section className="grid gap-4 md:grid-cols-3">
        <Stat label="Resumes" value={resumes.length} />
        <Stat label="Analyses" value={analyses.length} />
        <Stat label="Average ATS" value={avg} />
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-3xl bg-white p-6 shadow-card">
          <h2 className="font-display text-2xl">Latest analysis</h2>
          {latest ? (
            <div className="mt-6 space-y-5">
              <ScoreRing score={latest.atsScore} />
              <p className="text-sm text-ink/60">
                {latest.resumeId?.originalName || "Resume"} · {new Date(latest.createdAt).toLocaleString()}
              </p>
              {latest.jobMatchScore != null && (
                <p className="text-sm">
                  Job match: <strong>{latest.jobMatchScore}%</strong>
                </p>
              )}
              <Link href={`/analyses/${latest.id}`} className="inline-block text-sm font-medium text-moss hover:underline">
                Open full report →
              </Link>
            </div>
          ) : (
            <p className="mt-4 text-ink/55">No analyses yet. Upload a resume to get started.</p>
          )}
        </div>

        <div className="rounded-3xl bg-ink p-6 text-parchment">
          <h2 className="font-display text-2xl">Your files</h2>
          <ul className="mt-4 space-y-3">
            {resumes.length === 0 && <li className="text-parchment/60">Nothing uploaded yet.</li>}
            {resumes.map((resume) => (
              <li key={resume.id} className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
                <span className="truncate">{resume.originalName}</span>
                <Link href={`/resumes/${resume.id}`} className="shrink-0 text-sm text-leaf hover:underline">
                  View & Analyze
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section>
        <h2 className="font-display text-2xl">History</h2>
        <div className="mt-4 overflow-hidden rounded-3xl bg-white shadow-card">
          <table className="w-full text-left text-sm">
            <thead className="bg-mist/70 text-ink/60">
              <tr>
                <th className="px-5 py-3 font-medium">Resume</th>
                <th className="px-5 py-3 font-medium">ATS</th>
                <th className="px-5 py-3 font-medium">Job match</th>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {analyses.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-6 text-center text-ink/50">
                    No history recorded yet.
                  </td>
                </tr>
              )}
              {analyses.map((item) => (
                <tr key={item.id} className="border-t border-ink/5">
                  <td className="px-5 py-3 font-medium">
                    <Link href={`/analyses/${item.id}`} className="hover:text-moss">
                      {item.resumeId?.originalName || "Resume"}
                    </Link>
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        item.atsScore >= 75
                          ? "bg-moss/15 text-moss"
                          : item.atsScore >= 50
                            ? "bg-amber-100 text-amber-700"
                            : "bg-clay/15 text-clay"
                      }`}
                    >
                      {item.atsScore}
                    </span>
                  </td>
                  <td className="px-5 py-3">{item.jobMatchScore != null ? `${item.jobMatchScore}%` : "—"}</td>
                  <td className="px-5 py-3 text-ink/55">{new Date(item.createdAt).toLocaleDateString()}</td>
                  <td className="px-5 py-3 text-right">
                    <button onClick={() => deleteAnalysis(item.id)} className="text-xs text-clay hover:underline">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-3xl bg-white p-5 shadow-card">
      <p className="text-xs uppercase tracking-[0.18em] text-ink/45">{label}</p>
      <p className="mt-2 font-display text-4xl">{value}</p>
    </div>
  );
}
