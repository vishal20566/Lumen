from __future__ import annotations

import io
import re

from pypdf import PdfReader

SECTION_HINTS = (
    "experience",
    "education",
    "skills",
    "projects",
    "summary",
    "objective",
    "certifications",
    "awards",
)


def extract_text_from_pdf(data: bytes) -> str:
    reader = PdfReader(io.BytesIO(data))
    pages = []
    for page in reader.pages:
        pages.append(page.extract_text() or "")
    text = "\n".join(pages)
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def detect_email(text: str) -> bool:
    return bool(re.search(r"[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}", text, re.I))


def detect_phone(text: str) -> bool:
    return bool(re.search(r"(\+?\d[\d\s().-]{8,}\d)", text))


def detect_linkedin(text: str) -> bool:
    return bool(re.search(r"linkedin\.com/in/", text, re.I))


def detect_sections(text: str) -> list[str]:
    lower = text.lower()
    return [name for name in SECTION_HINTS if re.search(rf"\b{name}\b", lower)]
