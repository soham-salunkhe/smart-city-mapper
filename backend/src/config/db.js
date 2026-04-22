// ============================================================
// Prisma Client Singleton
// ============================================================
// Ensures only one PrismaClient instance is created.
// Import this wherever you need database access.
// ============================================================

const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
});

module.exports = prisma;
