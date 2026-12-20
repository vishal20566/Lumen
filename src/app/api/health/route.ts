import { prisma } from "@/lib/prisma";
import { env } from "@/lib/env";

export async function GET() {
  let database = false;
  let ai = false;
  try {
    await prisma.$queryRaw`SELECT 1`;
    database = true;
  } catch {
    database = false;
  }
  try {
    const res = await fetch(`${env().aiServiceUrl}/health`, { cache: "no-store" });
    ai = res.ok;
  } catch {
    ai = false;
  }
  const ok = database && ai;
  return Response.json({ ok, database, ai }, { status: ok ? 200 : 503 });
}
