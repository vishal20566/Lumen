import { randomBytes } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { env } from "@/lib/env";

const MAX_BYTES = 8 * 1024 * 1024;

export function uploadRoot() {
  return path.resolve(env().uploadDir);
}

export function storedPath(storedName: string) {
  return path.join(uploadRoot(), storedName);
}

export async function savePdf(file: File) {
  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
    throw new Error("Upload a PDF resume.");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("PDF must be 8 MB or smaller.");
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  if (!buffer.subarray(0, 5).toString("utf8").startsWith("%PDF")) {
    throw new Error("That file does not look like a valid PDF.");
  }
  const storedName = `${Date.now()}-${randomBytes(8).toString("hex")}.pdf`;
  await mkdir(uploadRoot(), { recursive: true });
  await writeFile(storedPath(storedName), buffer);
  return { buffer, storedName, size: buffer.length };
}

export async function removeStored(storedName: string) {
  await unlink(storedPath(storedName)).catch(() => {});
}
