import { jsonError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { env } from "@/lib/env";
import { ensureDemoAccount } from "../../../../prisma/demo-seed.mjs";

export const runtime = "nodejs";

export async function POST() {
  try {
    const demo = await ensureDemoAccount(prisma, env().uploadDir);
    return Response.json({
      ok: true,
      email: demo.email,
      password: demo.password,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not prepare demo workspace.";
    return jsonError(message, 500);
  }
}
