import Link from "next/link";
import { DemoButton } from "@/components/DemoButton";

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Upload your PDF resume",
    description:
      "Drop any PDF up to 8 MB. Lumen validates the file, extracts structured text via FastAPI, and stores your document securely for repeat runs.",
  },
  {
    step: "02",
    title: "Score ATS readiness & match a job",
    description:
      "Inspect a 100-point ATS breakdown across contact info, sections, word count, skills, and keyword density—optionally against a target job post.",
  },
  {
    step: "03",
    title: "Close gaps & explore roles",
    description:
      "Review matched vs. missing skills, follow prioritized improvement suggestions, compare matching role titles, and export a print-ready report.",
  },
];

const CAPABILITIES = [
  {
    title: "ATS Rubric & Breakdown",
    detail: "Transparent scoring across email, phone, LinkedIn, section headers, length, and technical keywords.",
  },
  {
    title: "Canonical Skill Extraction",
    detail: "Normalizes aliases like JS, TS, k8s, Postgres, and ReactJS against a 110+ skill catalog.",
  },
  {
    title: "Job-Description Gap Match",
    detail: "Paste any job posting to compute exact skill overlap percentage and highlight missing requirements.",
  },
  {
    title: "Role Recommendations",
    detail: "Ranks engineering, data, DevOps, AI, and security roles by overlap with your extracted profile.",
  },
  {
    title: "PDF Preview & Print Reports",
    detail: "Toggle between original PDF preview and extracted text, then print or save analysis reports.",
  },
  {
    title: "Coaching Suggestions",
    detail: "Deterministic ATS recommendations out of the box, with optional GPT-4o-mini coaching via OpenAI.",
  },
];

const PREVIEW_SKILLS = ["typescript", "react", "node.js", "postgresql", "docker", "aws"];
const PREVIEW_GAPS = ["kubernetes", "ci/cd", "jest"];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[radial-gradient(1200px_circle_at_10%_-10%,#d7eadf,transparent_45%),radial-gradient(900px_circle_at_100%_0%,#f3dcc8,transparent_40%),#f4efe4]">
      <header className="border-b border-ink/10 bg-parchment/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <Link
            href="/"
            className="font-display text-2xl font-medium tracking-tight text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-moss"
          >
            Lumen
          </Link>
          <nav aria-label="Primary" className="flex flex-wrap items-center gap-4 text-sm">
            <a
              href="#how-it-works"
              className="text-ink/75 transition hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-moss"
            >
              How it works
            </a>
            <a
              href="#features"
              className="text-ink/75 transition hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-moss"
            >
              Features
            </a>
            <Link
              href="/login"
              className="rounded-full border border-ink/15 px-4 py-1.5 text-ink/80 transition hover:border-moss hover:text-moss focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="rounded-full bg-ink px-4 py-1.5 font-medium text-parchment transition hover:bg-ink/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss"
            >
              Create account
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-20 px-6 py-14">
        <section className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-moss">AI-Powered Resume Analyzer</p>
            <h1 className="mt-4 font-display text-4xl leading-tight text-ink sm:text-5xl">
              See how recruiters—and ATS parsers—read your resume.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-ink/70">
              Lumen parses your PDF resume, extracts normalized technical skills, scores ATS readiness out of 100, and
              compares your background against any job description so you know exactly what to sharpen before applying.
            </p>

            <div className="mt-8 flex flex-wrap items-start gap-3">
              <DemoButton label="Try live demo (no sign-up)" />
              <Link
                href="/register"
                className="rounded-full border border-ink/20 bg-white px-6 py-3 text-sm font-medium text-ink transition hover:border-moss hover:text-moss focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss"
              >
                Create free account
              </Link>
            </div>

            <p className="mt-4 text-xs text-ink/55">
              Demo workspace comes pre-loaded with <span className="font-medium text-ink">sample-resume.pdf</span> and a
              full ATS + job-match report.
            </p>
          </div>

          <aside
            aria-label="Sample analysis preview"
            className="rounded-3xl border border-ink/10 bg-white p-6 shadow-card"
          >
            <div className="flex items-center justify-between border-b border-ink/10 pb-4">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-ink/45">Sample Report</p>
                <p className="mt-1 font-display text-xl text-ink">sample-resume.pdf</p>
              </div>
              <span className="rounded-full bg-moss/10 px-3 py-1 text-xs font-semibold text-moss">
                58% Job Match
              </span>
            </div>

            <div className="mt-5 flex items-center gap-5">
              <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full">
                {/* Background circle */}
                <svg
                  aria-hidden="true"
                  width="96"
                  height="96"
                  viewBox="0 0 96 96"
                  className="absolute inset-0 -rotate-90"
                >
                  {/* Track */}
                  <circle
                    cx="48"
                    cy="48"
                    r="40"
                    fill="none"
                    stroke="#1f6f5b"
                    strokeOpacity="0.2"
                    strokeWidth="8"
                  />

                  {/* Progress */}
                  <circle
                    cx="48"
                    cy="48"
                    r="40"
                    fill="none"
                    stroke="#1f6f5b"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray="251.3"
                    strokeDashoffset={251.3 * (1 - 0.82)}
                  />
                </svg>

                {/* Center text */}
                <span className="relative z-10 font-display text-2xl font-medium text-ink">
                  82
                </span>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-ink/50">Overall ATS Score</p>
                <p className="mt-1 font-display text-xl text-ink">82 out of 100</p>
                <p className="mt-1 text-xs text-ink/60">13 skills extracted · 6 matching roles ranked</p>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-ink/50">Matched Skills</p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {PREVIEW_SKILLS.map((skill) => (
                    <li
                      key={skill}
                      className="rounded-full border border-moss/25 bg-moss/10 px-3 py-1 text-xs font-medium text-moss"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-clay">Missing / Gap Skills</p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {PREVIEW_GAPS.map((skill) => (
                    <li
                      key={skill}
                      className="rounded-full border border-clay/30 bg-clay/10 px-3 py-1 text-xs font-medium text-clay"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>
        </section>

        <section id="how-it-works" className="space-y-6">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-moss">Workflow</p>
            <h2 className="mt-2 font-display text-3xl text-ink">From raw PDF to actionable edits in seconds</h2>
          </div>
          <ol className="grid gap-6 md:grid-cols-3">
            {WORKFLOW_STEPS.map((item) => (
              <li key={item.step} className="rounded-3xl bg-white p-6 shadow-card">
                <span className="font-display text-2xl text-moss">{item.step}</span>
                <h3 className="mt-3 font-display text-xl text-ink">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-ink/70">{item.description}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="features" className="space-y-6">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-moss">Capabilities</p>
            <h2 className="mt-2 font-display text-3xl text-ink">Built for thorough resume reviews</h2>
          </div>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map((cap) => (
              <li key={cap.title} className="rounded-3xl border border-ink/10 bg-white/85 p-6">
                <h3 className="font-display text-xl text-ink">{cap.title}</h3>
                <p className="mt-2 text-sm leading-6 text-ink/70">{cap.detail}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-3xl bg-ink p-8 text-parchment sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-xl">
              <p className="text-xs uppercase tracking-[0.2em] text-leaf">Portfolio Demo</p>
              <h2 className="mt-2 font-display text-3xl">Explore the full dashboard right now</h2>
              <p className="mt-3 text-sm leading-6 text-parchment/75">
                Sign in with one click to inspect a pre-generated ATS report, view the embedded PDF preview, or upload
                your own resume to test the FastAPI + PostgreSQL pipeline.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <DemoButton
                label="Open Demo Workspace"
                className="rounded-full bg-leaf px-6 py-3 text-sm font-medium text-ink transition hover:bg-leaf/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-parchment disabled:opacity-60"
              />
              <Link
                href="/login"
                className="rounded-full border border-white/20 px-5 py-3 text-sm text-parchment transition hover:border-leaf hover:text-leaf focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-parchment"
              >
                Sign in
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-ink/10 px-6 py-8 text-xs text-ink/55">
        <p>Lumen — Next.js, Prisma, PostgreSQL &amp; Python FastAPI</p>
        <div className="flex items-center gap-4">
          <Link href="/login" className="hover:text-ink">
            Sign in
          </Link>
          <Link href="/register" className="hover:text-ink">
            Create account
          </Link>
        </div>
      </footer>
    </div>
  );
}
