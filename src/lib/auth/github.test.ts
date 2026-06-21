import { describe, expect, it, vi } from "vitest";

import { hasVerifiedGitHubAdminEmail } from "@/lib/auth/github";

describe("GitHub admin email verification", () => {
  it("accepts a matching verified email", async () => {
    const fetchImplementation = vi.fn<typeof fetch>().mockResolvedValue(
      Response.json([
        {
          email: "owner@example.com",
          primary: true,
          verified: true,
          visibility: "private",
        },
      ]),
    );

    await expect(
      hasVerifiedGitHubAdminEmail(
        "access-token",
        "OWNER@example.com",
        fetchImplementation,
      ),
    ).resolves.toBe(true);
  });

  it("rejects matching but unverified email addresses", async () => {
    const fetchImplementation = vi.fn<typeof fetch>().mockResolvedValue(
      Response.json([
        {
          email: "owner@example.com",
          primary: true,
          verified: false,
          visibility: "private",
        },
      ]),
    );

    await expect(
      hasVerifiedGitHubAdminEmail(
        "access-token",
        "owner@example.com",
        fetchImplementation,
      ),
    ).resolves.toBe(false);
  });

  it("fails closed when GitHub is unavailable or the token is missing", async () => {
    const fetchImplementation = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(null, { status: 503 }));

    await expect(
      hasVerifiedGitHubAdminEmail(
        "access-token",
        "owner@example.com",
        fetchImplementation,
      ),
    ).resolves.toBe(false);
    await expect(
      hasVerifiedGitHubAdminEmail(
        null,
        "owner@example.com",
        fetchImplementation,
      ),
    ).resolves.toBe(false);
  });
});
