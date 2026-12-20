"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";

type Resume = { id: string; originalName: string; parsedText: string };
type Analysis = { id: string; atsScore: number; jobMatchScore: number | null; createdAt: string };

export default function ResumePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [resume, setResume] = useState<Resume | null>(null);
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [jobDescription, setJobDescription] = useState("");
  const [activeTab, setActiveTab] = useState<"pdf" | "text">("pdf");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<{ resume: Resume; analyses: Analysis[] }>(`/api/resumes/${id}`)
      .then((data) => {
        setResume(data.resume);
        setAnalyses(data.analyses);
      })
      .catch((err) => setError(err.message));
  }, [id]);

  async function runAnalysis(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = await api<{ analysis: { id: string } }>(`/api/resumes/${id}/analyze`, {
        method: "POST",
        body: { jobDescription },
      });
      router.push(`/analyses/${data.analysis.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setBusy(false);
    }
  }

  async function removeResume() {
    if (!confirm("Delete this resume and all its analyses?")) return;
    await api(`/api/resumes/${id}`, { method: "DELETE" });
    router.push("/");
  }

  async function removeAnalysis(analysisId: string, e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm("Delete this analysis report?")) return;
    try {
      await api(`/api/analyses/${analysisId}`, { method: "DELETE" });
      setAnalyses(analyses.filter((a) => a.id !== analysisId));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Delete failed");
    }
  }

  if (error && !resume) return <p className="text-clay">{error}</p>;
  if (!resume) return <p className="text-ink/60">Loading resume details…</p>;

  const pdfUrl = `/api/resumes/${id}/file`;

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <div>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-moss">Resume Document</p>
            <h1 className="mt-2 font-display text-3xl font-medium">{resume.originalName}</h1>
            <p className="mt-1 text-xs text-ink/55">
              Parsed {resume.parsedText ? resume.parsedText.split(/\s+/).length : 0} words from PDF
            </p>
          </div>
          <a
            href={pdfUrl}
            target="_blank"
            rel="noreferrer"
            className="shrink-0 rounded-full border border-ink/15 px-3 py-1 text-xs font-medium text-ink/70 hover:border-moss hover:text-moss"
          >
            Download PDF
          </a>
        </div>

        <div className="mt-6 flex items-center gap-2 border-b border-ink/10 pb-2">
          <button
            onClick={() => setActiveTab("pdf")}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
              activeTab === "pdf" ? "bg-moss text-white" : "bg-mist/60 text-ink/70 hover:bg-mist"
            }`}
          >
            PDF Preview
          </button>
          <button
            onClick={() => setActiveTab("text")}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
              activeTab === "text" ? "bg-moss text-white" : "bg-mist/60 text-ink/70 hover:bg-mist"
            }`}
          >
            Extracted Text
          </button>
        </div>

        <div className="mt-4 rounded-3xl bg-white p-4 shadow-card">
          {activeTab === "pdf" ? (
            <iframe src={pdfUrl} title={resume.originalName} className="h-[540px] w-full rounded-2xl border border-ink/10" />
          ) : (
            <pre className="h-[540px] overflow-auto whitespace-pre-wrap rounded-2xl bg-mist/30 p-5 text-sm leading-6 text-ink/80">
              {resume.parsedText}
            </pre>
          )}
        </div>

        <button onClick={removeResume} className="mt-4 text-xs font-medium text-clay hover:underline">
          Delete resume & all runs
        </button>
      </div>

      <div className="space-y-6">
        <form onSubmit={runAnalysis} className="rounded-3xl bg-white p-6 shadow-card">
          <h2 className="font-display text-2xl">Run Analysis</h2>
          <p className="mt-2 text-xs leading-5 text-ink/65">
            Optionally paste a job description below to match skills, identify missing keywords, and get ATS score
            adjustments.
          </p>
          <textarea
            className="mt-4 h-44 w-full rounded-2xl border border-ink/15 p-4 text-sm outline-none ring-moss focus:ring-2"
            placeholder="Paste target job description here…"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
          />
          {error && <p className="mt-3 text-sm text-clay">{error}</p>}
          <button
            className="mt-4 w-full rounded-full bg-moss py-3 text-sm font-medium text-white transition hover:bg-moss/90 disabled:opacity-50"
            disabled={busy}
          >
            {busy ? "Analyzing Resume & Skills…" : "Run ATS & Skill Analysis"}
          </button>
        </form>

        <div className="rounded-3xl bg-ink p-6 text-parchment">
          <h2 className="font-display text-2xl">Past Reports</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {analyses.length === 0 && <li className="text-xs text-parchment/60">No analysis reports generated yet.</li>}
            {analyses.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
                <Link href={`/analyses/${item.id}`} className="truncate hover:text-leaf">
                  <span className="font-medium">ATS {item.atsScore}</span>
                  {item.jobMatchScore != null ? ` · Job Match ${item.jobMatchScore}%` : ""}
                  <span className="block text-xs text-parchment/50">{new Date(item.createdAt).toLocaleString()}</span>
                </Link>
                <button
                  onClick={(e) => removeAnalysis(item.id, e)}
                  className="shrink-0 text-xs text-clay hover:underline"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
