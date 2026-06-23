import { describe, expect, it } from "vitest";

import { parseServerEnvironment } from "@/lib/env-schema";

const validEnvironment = {
  NODE_ENV: "development",
  DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/portfolio",
  AUTH_SECRET: "a-secure-auth-secret-with-32-characters",
  AUTH_GITHUB_ID: "github-client",
  AUTH_GITHUB_SECRET: "github-secret",
  AUTH_TRUST_HOST: "true",
  ADMIN_EMAIL: " Owner@Example.com ",
  UPLOADS_ENABLED: "true",
  UPLOADTHING_TOKEN: "uploadthing-token",
};

describe("server environment", () => {
  it("validates and normalizes required runtime settings", () => {
    const environment = parseServerEnvironment(validEnvironment);

    expect(environment.ADMIN_EMAIL).toBe("owner@example.com");
    expect(environment.AUTH_TRUST_HOST).toBe(true);
    expect(environment.UPLOADS_ENABLED).toBe(true);
    expect(environment.CANONICAL_URL).toBe("http://localhost:3000");
  });

  it("requires UploadThing credentials only when uploads are enabled", () => {
    expect(() =>
      parseServerEnvironment({
        ...validEnvironment,
        UPLOADTHING_TOKEN: undefined,
      }),
    ).toThrow(/UPLOADTHING_TOKEN/);

    expect(() =>
      parseServerEnvironment({
        ...validEnvironment,
        UPLOADS_ENABLED: "false",
        UPLOADTHING_TOKEN: undefined,
      }),
    ).not.toThrow();
  });

  it("requires an HTTPS canonical origin in production", () => {
    expect(() =>
      parseServerEnvironment({
        ...validEnvironment,
        NODE_ENV: "production",
        CANONICAL_URL: undefined,
      }),
    ).toThrow(/CANONICAL_URL/);

    expect(() =>
      parseServerEnvironment({
        ...validEnvironment,
        NODE_ENV: "production",
        CANONICAL_URL: "http://portfolio.example.com",
      }),
    ).toThrow(/HTTPS/);

    expect(
      parseServerEnvironment({
        ...validEnvironment,
        NODE_ENV: "production",
        CANONICAL_URL: "https://portfolio.example.com",
      }).CANONICAL_URL,
    ).toBe("https://portfolio.example.com");
  });

  it("rejects missing database and invalid admin auth settings", () => {
    expect(() =>
      parseServerEnvironment({
        ...validEnvironment,
        DATABASE_URL: undefined,
      }),
    ).toThrow(/DATABASE_URL/);

    expect(() =>
      parseServerEnvironment({
        ...validEnvironment,
        ADMIN_EMAIL: "not-an-email",
        AUTH_SECRET: "too-short",
      }),
    ).toThrow();
  });
});
