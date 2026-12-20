
import { jsonError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { ensureDemoAccount } from "../../../../prisma/demo-seed.mjs";
import { ensureDemoPdf } from "@/lib/demo-storage";

export const runtime = "nodejs";

export async function POST() {
  try {
    const size = await ensureDemoPdf();
    const demo = await ensureDemoAccount(prisma, String(size));

    return Response.json({
      ok: true,
      email: demo.email,
      password: demo.password,
    });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Could not prepare demo workspace.";

    return jsonError(message, 500);
  }
}
