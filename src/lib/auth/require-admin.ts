import "server-only";

import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { isAdminSession } from "@/lib/auth/admin";
import { getAuthEnvironment } from "@/lib/auth/environment";

export async function requireAdmin() {
  const session = await auth();
  const { ADMIN_EMAIL } = getAuthEnvironment();

  if (!isAdminSession(session, ADMIN_EMAIL)) {
    redirect("/login?callbackUrl=/admin");
  }

  return session!;
}
