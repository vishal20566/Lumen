"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

export default function UploadPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!file) {
      setError("Choose a PDF first.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const data = await api<{ resume: { id: string } }>("/api/resumes", { method: "POST", file: form });
      router.push(`/resumes/${data.resume.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <p className="text-xs uppercase tracking-[0.2em] text-moss">Upload</p>
      <h1 className="mt-2 font-display text-4xl">Add a resume</h1>
      <p className="mt-3 text-ink/65">PDF only. We extract text, then you can run skill and ATS analysis.</p>

      <form onSubmit={onSubmit} className="mt-8 rounded-3xl bg-white p-8 shadow-card">
        <label className="flex cursor-pointer flex-col items-center rounded-2xl border border-dashed border-ink/20 bg-mist/40 px-6 py-16 text-center">
          <span className="font-display text-2xl">{file ? file.name : "Drop a PDF here"}</span>
          <span className="mt-2 text-sm text-ink/50">or click to browse · max 8 MB</span>
          <input
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
        </label>
        {error && <p className="mt-4 text-sm text-clay">{error}</p>}
        <button className="mt-6 w-full rounded-full bg-moss py-3 text-white" disabled={busy}>
          {busy ? "Parsing PDF…" : "Upload and parse"}
        </button>
      </form>
    </div>
  );
}
