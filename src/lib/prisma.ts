import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "@/generated/prisma/client";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
    throw new Error("DATABASE_URL is not set.");
}

const parsedDatabaseUrl = new URL(databaseUrl);
const shouldUseSsl =
    parsedDatabaseUrl.searchParams.get("sslmode") === "require" ||
    !["localhost", "127.0.0.1"].includes(parsedDatabaseUrl.hostname);

const globalForPrisma = globalThis as typeof globalThis & {
    prisma: PrismaClient | undefined;
};

const prisma =
    globalForPrisma.prisma ??
    new PrismaClient({
        adapter: new PrismaPg({
            connectionString: databaseUrl,
            ssl: shouldUseSsl ? { rejectUnauthorized: false } : undefined,
        }),
    });

if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = prisma;
}

export default prisma;