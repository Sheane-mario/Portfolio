"use server";

import { signIn, signOut } from "@/auth";
import { parseCallbackPath } from "@/lib/auth/admin";

export async function signInWithGitHub(formData: FormData) {
  const callbackUrl = parseCallbackPath(formData.get("callbackUrl"));

  await signIn("github", {
    redirectTo: callbackUrl,
  });
}

export async function clearSession() {
  await signOut({
    redirectTo: "/login",
  });
}
