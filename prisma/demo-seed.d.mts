import type { PrismaClient } from "@prisma/client";

export declare const DEMO_ACCOUNT: {
  readonly name: string;
  readonly email: string;
  readonly password: string;
};

export declare function ensureDemoAccount(
  prisma: PrismaClient,
  uploadDir?: string,
): Promise<{
  email: string;
  password: string;
  userId: string;
  resumeId: string;
  analysisId: string;
}>;
