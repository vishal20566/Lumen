
import { readFile } from "node:fs/promises";
import path from "node:path";
import { uploadObject } from "@/lib/storage";

export async function ensureDemoPdf(): Promise<number> {
    const pdfPath = path.join(process.cwd(), "sample-resume.pdf");
    const buffer = await readFile(pdfPath);

    if (!buffer.subarray(0, 5).toString("utf8").startsWith("%PDF")) {
        throw new Error("Demo sample PDF is invalid.");
    }

    await uploadObject(
        "demo-sample-resume.pdf",
        buffer,
        "application/pdf"
    );

    return buffer.length;
}
