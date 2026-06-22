import "server-only";

import { db } from "@/lib/db";

export const PROFILE_KEY = "default";

export function getProfile() {
  return db.profile.findUnique({
    where: { key: PROFILE_KEY },
    include: {
      profileImage: {
        select: { altText: true },
      },
    },
  });
}

export function getPublicEducation() {
  return db.education.findMany({
    where: { isActive: true },
    orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
  });
}

export function getAdminEducation() {
  return db.education.findMany({
    orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
  });
}
