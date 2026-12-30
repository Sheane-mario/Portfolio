import { describe, expect, it } from "vitest";

import {
  categoryDeleteSchema,
  categoryFormSchema,
  normalizeCategoryNameKey,
} from "@/features/projects/category.schemas";

const validCategory = {
  name: "AI/ML",
  slug: "ai-ml",
  description: "Applied machine learning and intelligent systems.",
  displayOrder: "2",
  isActive: true,
  version: "0",
};

describe("category validation", () => {
  it("normalizes category name keys for case-insensitive uniqueness", () => {
    expect(normalizeCategoryNameKey("  AI/ML  ")).toBe("ai/ml");
    expect(normalizeCategoryNameKey("Software Engineering")).toBe(
      "software engineering",
    );
  });

  it("accepts valid category creation and update payloads", () => {
    const created = categoryFormSchema.safeParse(validCategory);
    expect(created.success).toBe(true);
    if (created.success) {
      expect(created.data.displayOrder).toBe(2);
      expect(created.data.version).toBe(0);
    }

    const updated = categoryFormSchema.safeParse({
      ...validCategory,
      id: "00000000-0000-4000-8000-000000000001",
      description: "   ",
      isActive: false,
      version: "3",
    });
    expect(updated.success).toBe(true);
    if (updated.success) {
      expect(updated.data.description).toBeNull();
      expect(updated.data.isActive).toBe(false);
    }
  });

  it("rejects empty names and invalid slugs", () => {
    const invalid = categoryFormSchema.safeParse({
      ...validCategory,
      name: "   ",
      slug: "Invalid Slug!",
    });

    expect(invalid.success).toBe(false);
    if (!invalid.success) {
      const errors = invalid.error.flatten().fieldErrors;
      expect(errors.name).toBeDefined();
      expect(errors.slug).toBeDefined();
    }
  });

  it("validates delete payloads", () => {
    expect(
      categoryDeleteSchema.safeParse({
        id: "00000000-0000-4000-8000-000000000001",
        version: "1",
      }).success,
    ).toBe(true);

    expect(
      categoryDeleteSchema.safeParse({
        id: "not-a-uuid",
        version: "0",
      }).success,
    ).toBe(false);
  });
});
