import { Prisma } from "@/generated/prisma/client";
import { createHealthResponse } from "@/features/health/health-response";
import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET() {
  return createHealthResponse(() => db.$queryRaw(Prisma.sql`SELECT 1`));
}
