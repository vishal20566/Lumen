
import { randomBytes } from "node:crypto";
import { uploadObject, deleteObject } from "@/lib/storage";

const MAX_BYTES = 8 * 1024 * 1024;

export async function savePdf(file: File) {
  if (
    file.type !== "application/pdf" &&
    !file.name.toLowerCase().endsWith(".pdf")
  ) {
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

  await uploadObject(storedName, buffer, "application/pdf");

  return {
    buffer,
    storedName,
    size: buffer.length,
  };
}

export async function removeStored(storedName: string) {
  try {
    await deleteObject(storedName);
  } catch (error) {
    console.error("Could not delete resume from R2:", error);
  }
}
