import "dotenv/config";
import { defineConfig } from "prisma/config";

// `url` stays optional here so `prisma generate` works before .env exists.
// Migrate commands fail on their own when DATABASE_URL is missing.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env.DATABASE_URL,
  },
});
