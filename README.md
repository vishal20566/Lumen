# Lumen — AI-Powered Resume Analyzer

Upload a PDF resume, extract skills, score ATS readiness, match a job description, and get role recommendations.

## Stack

- **App:** Next.js (App Router, React, Tailwind) — UI and API
- **Auth:** Auth.js credentials + HTTP-only session cookies
- **Database:** PostgreSQL via Prisma
- **Analysis:** Python FastAPI (PDF parse, skill extraction, ATS scoring). Optional OpenAI for richer suggestions.

## Local development

You need Node 20+, Python 3.9+, Docker (for Postgres), and a PDF resume.

```bash
cp .env.example .env
# set AUTH_SECRET to a long random string:
# openssl rand -base64 32

docker compose up -d postgres
npm install
npx prisma migrate dev --name init
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the public landing page, click **Try live demo** (or sign in with `demo@lumen.app` / `DemoUser123!`), or create an account and upload a PDF.

Optional: set `OPENAI_API_KEY` before starting the AI service to swap rule-based suggestions for GPT output.

## Production (Docker)

```bash
export AUTH_SECRET=$(openssl rand -base64 32)
docker compose up --build
```

Then open [http://localhost:3000](http://localhost:3000).

## App map

| Path | What it does |
| --- | --- |
| `/` | Public landing page (when signed out) or Dashboard (when signed in) |
| `/upload` | PDF upload + parse |
| `/resumes/:id` | Parsed text + job description matching |
| `/analyses/:id` | ATS score, skills, gaps, suggestions, jobs |
