import "server-only";

import { db } from "@/lib/db";

export function getPublicSocialLinks() {
  return db.socialLink.findMany({
    where: { isActive: true },
    orderBy: [
      { group: "asc" },
      { displayOrder: "asc" },
      { label: "asc" },
      { id: "asc" },
    ],
  });
}

export function getAdminSocialLinks() {
  return db.socialLink.findMany({
    orderBy: [
      { group: "asc" },
      { displayOrder: "asc" },
      { label: "asc" },
      { id: "asc" },
    ],
  });
}

export function getPublicCpAccounts() {
  return db.competitiveProgrammingProfile.findMany({
    where: { isActive: true },
    orderBy: [{ displayOrder: "asc" }, { label: "asc" }, { id: "asc" }],
  });
}

export function getAdminCpAccounts() {
  return db.competitiveProgrammingProfile.findMany({
    orderBy: [{ displayOrder: "asc" }, { label: "asc" }, { id: "asc" }],
  });
}

