import { describe, expect, it } from "vitest";

import {
  cpAccountFormSchema,
  socialLinkFormSchema,
} from "@/features/links/link.schemas";

const socialBase = {
  group: "CONTACT",
  label: "Contact me",
  handle: "",
  isActive: true,
  isFeatured: false,
  displayOrder: "0",
  version: "0",
};

describe("link validation", () => {
  it("accepts provider-appropriate social destinations", () => {
    expect(
      socialLinkFormSchema.safeParse({
        ...socialBase,
        provider: "EMAIL",
        url: "mailto:owner@example.com",
      }).success,
    ).toBe(true);
    expect(
      socialLinkFormSchema.safeParse({
        ...socialBase,
        provider: "TELEGRAM",
        url: "tg://resolve?domain=example",
      }).success,
    ).toBe(true);
    expect(
      socialLinkFormSchema.safeParse({
        ...socialBase,
        provider: "LINKEDIN",
        url: "https://linkedin.com/in/example",
      }).success,
    ).toBe(true);
  });

  it("rejects unsafe or mismatched social destinations", () => {
    expect(
      socialLinkFormSchema.safeParse({
        ...socialBase,
        provider: "EMAIL",
        url: "https://example.com",
      }).success,
    ).toBe(false);
    expect(
      socialLinkFormSchema.safeParse({
        ...socialBase,
        provider: "GITHUB",
        url: "javascript:alert(1)",
      }).success,
    ).toBe(false);
  });

  it("requires HTTPS for competitive-programming profiles", () => {
    const base = {
      provider: "CODEFORCES",
      label: "Codeforces",
      handle: "example",
      isActive: true,
      isFeatured: false,
      displayOrder: "0",
      version: "0",
    };

    expect(
      cpAccountFormSchema.safeParse({
        ...base,
        url: "https://codeforces.com/profile/example",
      }).success,
    ).toBe(true);
    expect(
      cpAccountFormSchema.safeParse({
        ...base,
        url: "http://codeforces.com/profile/example",
      }).success,
    ).toBe(false);
  });
});

