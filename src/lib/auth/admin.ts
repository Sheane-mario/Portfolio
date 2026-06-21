import type { Session } from "next-auth";
import { z } from "zod";

const internalPathSchema = z
  .string()
  .trim()
  .max(2048)
  .refine(
    (value) =>
      value.startsWith("/") &&
      !value.startsWith("//") &&
      !value.includes("\\"),
    "Callback URL must be an internal path.",
  );

export function normalizeEmail(email: string | null | undefined) {
  return email?.trim().toLowerCase() ?? null;
}

export function isAdminEmail(
  email: string | null | undefined,
  configuredAdminEmail: string,
) {
  return normalizeEmail(email) === normalizeEmail(configuredAdminEmail);
}

export function isAdminSession(
  session: Session | null,
  configuredAdminEmail: string,
) {
  return isAdminEmail(session?.user?.email, configuredAdminEmail);
}

export function parseCallbackPath(
  callbackUrl: FormDataEntryValue | string | null | undefined,
) {
  const result = internalPathSchema.safeParse(callbackUrl);
  return result.success ? result.data : "/admin";
}

export function createAdminLoginUrl(
  requestUrl: URL,
  hasAuthenticatedUser: boolean,
) {
  const loginUrl = new URL("/login", requestUrl);
  loginUrl.searchParams.set(
    "callbackUrl",
    parseCallbackPath(`${requestUrl.pathname}${requestUrl.search}`),
  );

  if (hasAuthenticatedUser) {
    loginUrl.searchParams.set("error", "AccessDenied");
  }

  return loginUrl;
}
