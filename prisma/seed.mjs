import { PrismaClient } from "@prisma/client";
import { ensureDemoAccount } from "./demo-seed.mjs";

const prisma = new PrismaClient();

async function main() {
  const result = await ensureDemoAccount(prisma);
  console.log(`Seeded demo account (${result.email}) with resume ${result.resumeId} and analysis ${result.analysisId}`);
}

main()
  .catch((err) => {
    console.error("Failed to seed database:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
