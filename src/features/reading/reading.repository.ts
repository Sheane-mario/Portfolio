import "server-only";

import { db } from "@/lib/db";

export function getPublicReading() {
  return db.currentBook.findMany({
    where: { isActive: true },
    orderBy: [{ displayOrder: "asc" }, { title: "asc" }, { id: "asc" }],
    select: {
      id: true,
      title: true,
      author: true,
      currentSection: true,
      descriptionMarkdown: true,
      learningContext: true,
      referenceUrl: true,
      coverImageUrl: true,
      isActive: true,
      displayOrder: true,
      version: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

export function getAdminReading() {
  return db.currentBook.findMany({
    orderBy: [
      { isActive: "desc" },
      { displayOrder: "asc" },
      { title: "asc" },
      { id: "asc" },
    ],
    include: {
      coverImage: {
        select: { altText: true },
      },
    },
  });
}

export type PublicReadingEntry = Awaited<
  ReturnType<typeof getPublicReading>
>[number];
