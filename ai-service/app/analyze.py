from __future__ import annotations

import asyncio
import logging
import os
import re
from collections import Counter

from openai import OpenAI

from .catalog import CANONICAL_SKILLS, JOBS, SKILL_ALIASES
from .parser import detect_email, detect_linkedin, detect_phone, detect_sections

logger = logging.getLogger("ai_service")


def _normalize(text: str) -> str:
    text = re.sub(r"(?<=\w)\.(?=\s|$)", " ", text.lower())
    clean = re.sub(r"[^a-z0-9.+#/\-]+", " ", text)
    return re.sub(r"\s+", " ", clean).strip()


def extract_skills(text: str) -> list[str]:
    blob = f" {_normalize(text)} "
    found: set[str] = set()

    for alias, canonical in SKILL_ALIASES.items():
        pattern = rf"(?<=[\s,;:()/])" + re.escape(alias) + rf"(?=[\s,;:()/.\-]|$)"
        if re.search(pattern, blob):
            found.add(canonical)

    for skill in CANONICAL_SKILLS:
        pattern = rf"(?<=[\s,;:()/])" + re.escape(skill) + rf"(?=[\s,;:()/.\-]|$)"
        if re.search(pattern, blob):
            found.add(skill)

    return sorted(found)




def extract_jd_skills(job_description: str) -> list[str]:
    skills = extract_skills(job_description)
    if skills:
        return skills
    tokens = [t for t in _normalize(job_description).split() if len(t) > 2]
    common = [w for w, _ in Counter(tokens).most_common(12)]
    return common


def ats_score(text: str, skills: list[str], job_description: str | None) -> dict:
    sections = detect_sections(text)
    words = len(re.findall(r"\b\w+\b", text))
    breakdown = {
        "contact": 18 if detect_email(text) else 4,
        "phone": 8 if detect_phone(text) else 2,
        "linkedin": 6 if detect_linkedin(text) else 0,
        "sections": min(18, len(sections) * 3),
        "length": 16 if 350 <= words <= 900 else (10 if 200 <= words <= 1200 else 4),
        "skills": min(20, len(skills) * 2),
        "keywords": 14,
    }

    if job_description:
        jd_skills = set(extract_jd_skills(job_description))
        overlap = len(jd_skills & set(skills))
        breakdown["keywords"] = int(24 * (overlap / max(len(jd_skills), 1)))
    else:
        breakdown["keywords"] = 12 if len(skills) >= 8 else 6

    total = min(100, sum(breakdown.values()))
    return {
        "score": total,
        "breakdown": breakdown,
        "word_count": words,
        "sections": sections,
        "has_email": detect_email(text),
        "has_phone": detect_phone(text),
        "has_linkedin": detect_linkedin(text),
    }


def match_job(skills: list[str], job_description: str) -> dict:
    jd_skills = extract_jd_skills(job_description)
    resume = set(skills)
    required = set(jd_skills)
    matched = sorted(resume & required)
    missing = sorted(required - resume)
    score = int(round(100 * len(matched) / max(len(required), 1))) if required else 0
    return {
        "score": score,
        "matched_skills": matched,
        "missing_skills": missing,
        "job_skills": jd_skills,
    }


def recommend_jobs(skills: list[str], limit: int = 6) -> list[dict]:
    resume = set(skills)
    ranked = []
    for job in JOBS:
        required = set(job["skills"])
        overlap = resume & required
        missing = required - resume
        score = int(round(100 * len(overlap) / max(len(required), 1)))
        ranked.append(
            {
                **job,
                "match_score": score,
                "matched_skills": sorted(overlap),
                "missing_skills": sorted(missing),
            }
        )
    ranked.sort(key=lambda j: j["match_score"], reverse=True)
    return ranked[:limit]


def rule_suggestions(text: str, skills: list[str], match: dict | None, ats: dict) -> list[str]:
    tips: list[str] = []
    if not ats["has_email"]:
        tips.append("Add a professional email near the top so ATS parsers can contact you.")
    if not ats["has_phone"]:
        tips.append("Include a phone number in the header.")
    if not ats["has_linkedin"]:
        tips.append("Add your LinkedIn URL; many ATS systems look for it.")
    if "experience" not in ats["sections"]:
        tips.append("Use a clear Experience heading so parsers detect work history.")
    if "education" not in ats["sections"]:
        tips.append("Add an Education section with degree, school, and dates.")
    if "skills" not in ats["sections"]:
        tips.append("Create a dedicated Skills section with tools spelled the way job posts do.")
    if ats["word_count"] < 300:
        tips.append("Expand bullets with quantified impact (metrics, scope, outcomes).")
    if ats["word_count"] > 1100:
        tips.append("Tighten the resume toward 1–2 pages; drop older or unrelated roles.")
    if len(skills) < 8:
        tips.append("List more concrete tools and technologies instead of only soft skills.")
    if match and match["missing_skills"]:
        missing = ", ".join(match["missing_skills"][:8])
        tips.append(f"Mirror language from the job post for: {missing}.")
    if not tips:
        tips.append("Lead each bullet with a strong verb and a measurable result.")
    return tips[:8]


def _llm_suggestions_sync(text: str, job_description: str | None, skills: list[str]) -> list[str] | None:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        return None
    client = OpenAI(api_key=api_key)
    prompt = (
        "You are a resume coach. Give 5 concise, specific suggestions to improve this resume "
        "for Applicant Tracking Systems. Return a numbered list only.\n\n"
        f"Extracted skills: {', '.join(skills) or 'none'}\n\n"
        f"Job description:\n{(job_description or 'Not provided')[:4000]}\n\n"
        f"Resume:\n{text[:6000]}"
    )
    try:
        response = client.chat.completions.create(
            model=os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
            messages=[{"role": "user", "content": prompt}],
            temperature=0.4,
        )
        content = response.choices[0].message.content or ""
        lines = [re.sub(r"^\s*\d+[.)]\s*", "", line).strip(" -") for line in content.splitlines()]
        return [line for line in lines if len(line) > 12][:6]
    except Exception as exc:
        logger.warning(f"OpenAI suggestion generation failed: {exc}")
        return None


async def llm_suggestions(text: str, job_description: str | None, skills: list[str]) -> list[str] | None:
    return await asyncio.to_thread(_llm_suggestions_sync, text, job_description, skills)


async def analyze(text: str, job_description: str | None = None) -> dict:
    skills = extract_skills(text)
    ats = ats_score(text, skills, job_description)
    match = match_job(skills, job_description) if job_description else None
    suggestions = await llm_suggestions(text, job_description, skills)
    if not suggestions:
        suggestions = rule_suggestions(text, skills, match, ats)
    return {
        "raw_text": text,
        "skills": skills,
        "ats": ats,
        "job_match": match,
        "missing_skills": match["missing_skills"] if match else [],
        "suggestions": suggestions,
        "recommended_jobs": recommend_jobs(skills),
    }

