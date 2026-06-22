import { describe, expect, it } from "vitest";

import {
  MAX_IMAGE_BYTES,
  uploadImageInputSchema,
  validateImageSelection,
} from "@/features/media/media.schemas";

describe("media upload validation", () => {
  it("accepts supported images up to 5 MB", () => {
    expect(
      validateImageSelection({
        type: "image/webp",
        size: MAX_IMAGE_BYTES,
      }),
    ).toBeNull();
  });

  it("rejects unsupported types and oversized files", () => {
    expect(
      validateImageSelection({ type: "image/svg+xml", size: 10_000 }),
    ).toMatch(/JPEG/);
    expect(
      validateImageSelection({
        type: "image/png",
        size: MAX_IMAGE_BYTES + 1,
      }),
    ).toMatch(/5 MB/);
  });

  it("requires alt text and a saved owner for non-profile images", () => {
    expect(
      uploadImageInputSchema.safeParse({
        target: "PROFILE",
        recordId: null,
        altText: "Portrait of the portfolio owner",
      }).success,
    ).toBe(true);

    expect(
      uploadImageInputSchema.safeParse({
        target: "PROJECT",
        recordId: null,
        altText: "Project dashboard",
      }).success,
    ).toBe(false);

    expect(
      uploadImageInputSchema.safeParse({
        target: "BLOG",
        recordId: "00000000-0000-4000-8000-000000000001",
        altText: " ",
      }).success,
    ).toBe(false);
  });
});

