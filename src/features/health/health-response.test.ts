import { describe, expect, it, vi } from "vitest";

import { createHealthResponse } from "@/features/health/health-response";

describe("health response", () => {
  it("returns ok when the database responds", async () => {
    const checkDatabase = vi.fn().mockResolvedValue([{ "?column?": 1 }]);

    const response = await createHealthResponse(checkDatabase);

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    await expect(response.json()).resolves.toEqual({ status: "ok" });
  });

  it("returns service unavailable without exposing database details", async () => {
    const checkDatabase = vi
      .fn()
      .mockRejectedValue(new Error("postgresql://secret@example/db"));

    const response = await createHealthResponse(checkDatabase);
    const body = await response.text();

    expect(response.status).toBe(503);
    expect(body).toBe('{"status":"unavailable"}');
    expect(body).not.toContain("postgresql");
    expect(body).not.toContain("secret");
  });
});
