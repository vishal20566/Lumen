from typing import Optional

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from pydantic import BaseModel

from .analyze import analyze
from .parser import extract_text_from_pdf

app = FastAPI(title="Resume Analyzer AI", version="1.0.0")


class AnalyzeBody(BaseModel):
    text: str
    job_description: Optional[str] = None


@app.get("/health")
def health():
    return {"ok": True}


@app.post("/parse")
async def parse_resume(file: UploadFile = File(...)):
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(400, "Upload a PDF resume.")
    data = await file.read()
    if not data:
        raise HTTPException(400, "Empty file.")
    try:
        text = extract_text_from_pdf(data)
    except Exception as exc:
        raise HTTPException(422, f"Could not parse PDF: {exc}") from exc
    if len(text) < 40:
        raise HTTPException(422, "Could not extract enough text from this PDF.")
    return {"text": text}


@app.post("/analyze")
async def analyze_resume(
    file: UploadFile = File(...),
    job_description: Optional[str] = Form(default=None),
):
    parsed = await parse_resume(file)
    return await analyze(parsed["text"], job_description)


@app.post("/analyze-text")
async def analyze_text(body: AnalyzeBody):
    if len(body.text.strip()) < 40:
        raise HTTPException(422, "Resume text is too short.")
    return await analyze(body.text, body.job_description)

