// lib/prisma.ts
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = global as unknown as { prisma: PrismaClient };

// Prisma 7 + prisma.config.ts pattern:
// Instead of reading datasource URL from schema.prisma at runtime,
// the client expects runtime connection options (adapter).
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
	throw new Error("DATABASE_URL is not set");
}

// PrismaPg is the PostgreSQL driver adapter used by Prisma Client.
// It gives Prisma the connection details via `connectionString`.
const adapter = new PrismaPg({ connectionString });

// Reuse a single Prisma client in development to avoid creating
// many DB connections during hot reload.
export const prisma =
	globalForPrisma.prisma ||
	new PrismaClient({
		adapter,
	});

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
