import "server-only";

import { PublishStatus } from "@/generated/prisma/client";
import { db } from "@/lib/db";

export function getPublicCertifications() {
  return db.certification.findMany({
    where: { status: PublishStatus.PUBLISHED },
    orderBy: [
      { displayOrder: "asc" },
      { issueDate: "desc" },
      { publishedAt: "desc" },
      { id: "asc" },
    ],
    select: {
      id: true,
      title: true,
      issuer: true,
      issueDate: true,
      credentialId: true,
      verificationUrl: true,
      contextMarkdown: true,
      certificateImageUrl: true,
      imageAltText: true,
    },
  });
}

export function getAdminCertifications() {
  return db.certification.findMany({
    orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
  });
}

export function getAdminCertification(id: string) {
  return db.certification.findUnique({ where: { id } });
}

export type PublicCertification = Awaited<
  ReturnType<typeof getPublicCertifications>
>[number];
