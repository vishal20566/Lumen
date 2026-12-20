function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export function env() {
  return {
    databaseUrl: required("DATABASE_URL"),
    authSecret: required("AUTH_SECRET"),
    aiServiceUrl: process.env.AI_SERVICE_URL || "http://127.0.0.1:8000",
    uploadDir: process.env.UPLOAD_DIR || "uploads",
  };
}
