import "server-only";

import { PublishStatus } from "@/generated/prisma/client";
import { db } from "@/lib/db";

const publicCardSelect = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  sourceName: true,
  solutionStatus: true,
  answerAvailability: true,
  aiAssistanceUsed: true,
  topics: true,
  publishedAt: true,
};

export function getPublicJournalEntries() {
  return db.mathProblemEntry.findMany({
    where: { status: PublishStatus.PUBLISHED },
    orderBy: [{ publishedAt: "desc" }, { id: "asc" }],
    select: publicCardSelect,
  });
}

export function getRecentJournalEntries(limit = 3) {
  return db.mathProblemEntry.findMany({
    where: { status: PublishStatus.PUBLISHED },
    orderBy: [{ publishedAt: "desc" }, { id: "asc" }],
    take: limit,
    select: publicCardSelect,
  });
}

export function getPublicJournalEntry(slug: string) {
  return db.mathProblemEntry.findFirst({
    where: { slug, status: PublishStatus.PUBLISHED },
  });
}

export function getAdminJournalEntries() {
  return db.mathProblemEntry.findMany({
    orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
    select: {
      id: true,
      title: true,
      slug: true,
      solutionStatus: true,
      answerAvailability: true,
      aiAssistanceUsed: true,
      status: true,
      publishedAt: true,
      updatedAt: true,
      version: true,
    },
  });
}

export function getAdminJournalEntry(id: string) {
  return db.mathProblemEntry.findUnique({ where: { id } });
}

export type PublicJournalCard = Awaited<
  ReturnType<typeof getPublicJournalEntries>
>[number];
