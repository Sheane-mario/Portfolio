import { describe, expect, it } from "vitest";

import {
  createAdminLoginUrl,
  isAdminEmail,
  isAdminSession,
  normalizeEmail,
  parseCallbackPath,
} from "@/lib/auth/admin";

describe("admin authorization policy", () => {
  it("normalizes email before an exact comparison", () => {
    expect(normalizeEmail(" Owner@Example.COM ")).toBe("owner@example.com");
    expect(isAdminEmail("OWNER@example.com", "owner@example.com")).toBe(true);
    expect(isAdminEmail("other@example.com", "owner@example.com")).toBe(false);
  });

  it("does not authorize a session belonging to another authenticated user", () => {
    expect(
      isAdminSession(
        {
          expires: new Date(Date.now() + 60_000).toISOString(),
          user: { email: "other@example.com" },
        },
        "owner@example.com",
      ),
    ).toBe(false);
  });

  it("accepts only internal callback paths", () => {
    expect(parseCallbackPath("/admin/projects?status=draft")).toBe(
      "/admin/projects?status=draft",
    );
    expect(parseCallbackPath("https://attacker.example/admin")).toBe("/admin");
    expect(parseCallbackPath("//attacker.example/admin")).toBe("/admin");
    expect(parseCallbackPath("/admin\\redirect")).toBe("/admin");
  });

  it("builds a login redirect without permitting an external callback", () => {
    const loginUrl = createAdminLoginUrl(
      new URL("https://portfolio.example/admin/projects?status=draft"),
      true,
    );

    expect(loginUrl.pathname).toBe("/login");
    expect(loginUrl.searchParams.get("callbackUrl")).toBe(
      "/admin/projects?status=draft",
    );
    expect(loginUrl.searchParams.get("error")).toBe("AccessDenied");
  });
});
