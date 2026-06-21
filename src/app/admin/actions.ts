"use server";

import { signOut } from "@/auth";
import { requireAdmin } from "@/lib/auth/require-admin";

export async function signOutAdmin() {
  await requireAdmin();
  await signOut({
    redirectTo: "/",
  });
}
