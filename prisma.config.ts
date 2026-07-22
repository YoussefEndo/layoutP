import { defineConfig } from "prisma/config";

// SQL Server Express named instance — Windows Authentication
const databaseUrl = process.env["DATABASE_URL"] 
  ?? "sqlserver://localhost\\SQLEXPRESS:1433;database=LayoutFlow;integratedSecurity=true;trustServerCertificate=true;encrypt=true;";

export default defineConfig({
  earlyAccess: true,
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "node prisma/seed.js",
  },
  datasource: {
    url: databaseUrl,
  },
  client: {
    datasources: {
      db: {
        url: databaseUrl,
      },
    },
  },
});