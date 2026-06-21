import { describe, expect, it } from "vitest";

import { getAuthEnvironment } from "@/lib/auth/environment";

describe("authentication environment", () => {
  it("validates and normalizes required settings", () => {
    const environment = getAuthEnvironment({
      ADMIN_EMAIL: " Owner@Example.com ",
      AUTH_GITHUB_ID: "github-client",
      AUTH_GITHUB_SECRET: "github-secret",
      AUTH_SECRET: "a-secure-auth-secret-with-32-characters",
    });

    expect(environment.ADMIN_EMAIL).toBe("owner@example.com");
  });

  it("rejects missing or invalid settings", () => {
    expect(() => getAuthEnvironment({})).toThrow();
    expect(() =>
      getAuthEnvironment({
        ADMIN_EMAIL: "not-an-email",
        AUTH_GITHUB_ID: "github-client",
        AUTH_GITHUB_SECRET: "github-secret",
        AUTH_SECRET: "too-short",
      }),
    ).toThrow();
  });
});
