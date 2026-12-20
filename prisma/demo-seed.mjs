import fs from "node:fs/promises";
import path from "node:path";
import { hash } from "bcryptjs";

export const DEMO_ACCOUNT = {
  name: "Jane Doe (Demo)",
  email: "demo@lumen.app",
  password: "DemoUser123!",
};

const DEMO_STORED_NAME = "demo-sample-resume.pdf";
const DEMO_ORIGINAL_NAME = "sample-resume.pdf";

const SAMPLE_PARSED_TEXT = [
  "Jane Doe",
  "jane.doe@email.com +1-555-0100 linkedin.com/in/janedoe",
  "Summary",
  "Full-stack engineer building React and Node.js products.",
  "Skills",
  "JavaScript TypeScript Python React Node.js Express FastAPI PostgreSQL MongoDB Docker AWS Git",
  "Experience",
  "Software Engineer at Harbor Digital 2021-2025",
  "Shipped REST APIs and dashboards used by 40k users.",
  "Education",
  "B.S. Computer Science",
].join("\n");

const SAMPLE_JOB_DESCRIPTION =
  "Senior Full-Stack Engineer building scalable SaaS products with React, TypeScript, Node.js, PostgreSQL, Docker, Kubernetes, and AWS. Experience with REST APIs, CI/CD, and automated testing (Jest/Playwright).";

const SAMPLE_ANALYSIS_DATA = {
  jobDescription: SAMPLE_JOB_DESCRIPTION,
  skills: [
    "aws",
    "docker",
    "express",
    "fastapi",
    "git",
    "javascript",
    "mongodb",
    "node.js",
    "postgresql",
    "python",
    "react",
    "rest apis",
    "typescript",
  ],
  atsScore: 82,
  atsBreakdown: {
    contact: 18,
    phone: 8,
    linkedin: 6,
    sections: 12,
    length: 4,
    skills: 20,
    keywords: 14,
  },
  jobMatchScore: 58,
  matchedSkills: [
    "aws",
    "docker",
    "node.js",
    "postgresql",
    "react",
    "rest apis",
    "typescript",
  ],
  missingSkills: ["ci/cd", "jest", "kubernetes", "playwright", "testing"],
  suggestions: [
    "Expand bullets with quantified impact (metrics, scope, outcomes).",
    "Mirror language from the job post for: ci/cd, jest, kubernetes, playwright, testing.",
  ],
  recommendedJobs: [
    {
      id: "fs-node",
      title: "Full-Stack Engineer",
      company: "Harbor Digital",
      location: "Hybrid · NYC",
      level: "Mid-Senior",
      skills: ["react", "node.js", "express", "mongodb", "typescript", "rest apis", "docker"],
      summary: "Own features from API to UI for a B2B SaaS platform.",
      match_score: 100,
      matched_skills: ["docker", "express", "mongodb", "node.js", "react", "rest apis", "typescript"],
      missing_skills: [],
    },
    {
      id: "mobile",
      title: "Mobile Engineer (React Native)",
      company: "Wayfarer",
      location: "Remote",
      level: "Mid",
      skills: ["react", "javascript", "typescript", "redux", "rest apis", "git"],
      summary: "Ship iOS and Android features from a shared codebase.",
      match_score: 83,
      matched_skills: ["git", "javascript", "react", "rest apis", "typescript"],
      missing_skills: ["redux"],
    },
    {
      id: "be-python",
      title: "Backend Engineer (Python)",
      company: "Atlas Data",
      location: "Remote",
      level: "Mid",
      skills: ["python", "fastapi", "postgresql", "docker", "redis", "rest apis", "pytest"],
      summary: "Design APIs and data pipelines for analytics products.",
      match_score: 71,
      matched_skills: ["docker", "fastapi", "postgresql", "python", "rest apis"],
      missing_skills: ["pytest", "redis"],
    },
    {
      id: "ai-fullstack",
      title: "AI Application Engineer",
      company: "Vector Works",
      location: "Remote",
      level: "Mid",
      skills: ["python", "javascript", "openai api", "langchain", "react", "fastapi", "large language models"],
      summary: "Integrate LLMs into product workflows with evaluation and guardrails.",
      match_score: 57,
      matched_skills: ["fastapi", "javascript", "python", "react"],
      missing_skills: ["langchain", "large language models", "openai api"],
    },
    {
      id: "fe-react",
      title: "Frontend Engineer",
      company: "Northwind Labs",
      location: "Remote",
      level: "Mid",
      skills: ["react", "typescript", "javascript", "tailwind css", "html", "css", "git", "jest"],
      summary: "Build product UI, design systems, and accessible web apps.",
      match_score: 50,
      matched_skills: ["git", "javascript", "react", "typescript"],
      missing_skills: ["css", "html", "jest", "tailwind css"],
    },
    {
      id: "ml-eng",
      title: "Machine Learning Engineer",
      company: "Lumen AI",
      location: "San Francisco",
      level: "Senior",
      skills: ["python", "machine learning", "pytorch", "pandas", "nlp", "aws", "docker"],
      summary: "Ship models from notebook to production inference.",
      match_score: 43,
      matched_skills: ["aws", "docker", "python"],
      missing_skills: ["machine learning", "nlp", "pandas", "pytorch"],
    },
  ],
  wordCount: 59,
};

async function ensureSamplePdfFile(uploadDir) {
  const rootSample = path.resolve(DEMO_ORIGINAL_NAME);
  const targetDir = path.resolve(uploadDir);
  const targetPath = path.join(targetDir, DEMO_STORED_NAME);

  await fs.mkdir(targetDir, { recursive: true });
  try {
    const existing = await fs.stat(targetPath);
    return existing.size;
  } catch {
    const bytes = await fs.readFile(rootSample);
    await fs.writeFile(targetPath, bytes);
    return bytes.length;
  }
}

/**
 * Ensures the portfolio demo account, sample PDF, and generated analysis report exist.
 * Safe to run repeatedly; restores deleted sample records or missing PDF storage on demand.
 */
export async function ensureDemoAccount(prisma, uploadDir = process.env.UPLOAD_DIR || "uploads") {
  let user = await prisma.user.findUnique({ where: { email: DEMO_ACCOUNT.email } });
  if (!user) {
    user = await prisma.user.create({
      data: {
        name: DEMO_ACCOUNT.name,
        email: DEMO_ACCOUNT.email,
        passwordHash: await hash(DEMO_ACCOUNT.password, 10),
      },
    });
  }

  const size = await ensureSamplePdfFile(uploadDir);

  let resume = await prisma.resume.findFirst({
    where: { userId: user.id, storedName: DEMO_STORED_NAME },
  });
  if (!resume) {
    resume = await prisma.resume.create({
      data: {
        userId: user.id,
        originalName: DEMO_ORIGINAL_NAME,
        storedName: DEMO_STORED_NAME,
        mimeType: "application/pdf",
        size,
        parsedText: SAMPLE_PARSED_TEXT,
      },
    });
  }

  let analysis = await prisma.analysis.findFirst({
    where: { userId: user.id, resumeId: resume.id },
    orderBy: { createdAt: "desc" },
  });
  if (!analysis) {
    analysis = await prisma.analysis.create({
      data: {
        userId: user.id,
        resumeId: resume.id,
        ...SAMPLE_ANALYSIS_DATA,
      },
    });
  }

  return {
    email: DEMO_ACCOUNT.email,
    password: DEMO_ACCOUNT.password,
    userId: user.id,
    resumeId: resume.id,
    analysisId: analysis.id,
  };
}
