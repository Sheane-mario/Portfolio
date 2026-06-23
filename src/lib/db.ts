import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "@/generated/prisma/client";
import { getServerEnvironment } from "@/lib/env";

const createPrismaClient = () => {
  const environment = getServerEnvironment();

  const adapter = new PrismaPg({ connectionString: environment.DATABASE_URL });

  return new PrismaClient({
    adapter,
    log:
      environment.NODE_ENV === "development"
        ? ["query", "info", "warn", "error"]
        : ["error"],
  });
};

const globalForPrisma = globalThis as unknown as {
  prisma?: ReturnType<typeof createPrismaClient>;
};

export const db = globalForPrisma.prisma ?? createPrismaClient();

if (getServerEnvironment().NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
