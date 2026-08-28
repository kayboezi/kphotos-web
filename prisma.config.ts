import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    // Prisma Migrate/introspection connect directly (non-pooled) — the app
    // itself connects via the @prisma/adapter-neon driver adapter instead
    // (see src/lib/prisma.ts), which uses DATABASE_URL (pooled).
    url: env("DIRECT_URL"),
  },
  migrations: {
    seed: "npx tsx prisma/seed.ts",
  },
});
