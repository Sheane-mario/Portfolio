import { describe, expect, it } from "vitest";

import { readingFormSchema } from "@/features/reading/reading.schemas";

const validEntry = {
  title: "Designing Data-Intensive Applications",
  author: "Martin Kleppmann",
  currentSection: "Part I",
  descriptionMarkdown: "A book about **data systems**.",
  learningContext: "Applying the reliability chapters to a portfolio CMS.",
  referenceUrl: "https://dataintensive.net/",
  coverImageUrl: "https://images.example.com/ddia.webp",
  isActive: true,
  displayOrder: "0",
  version: "1",
};

describe("current reading validation", () => {
  it("accepts a complete active reading entry", () => {
    expect(readingFormSchema.safeParse(validEntry).success).toBe(true);
  });

  it("requires title and author", () => {
    const parsed = readingFormSchema.safeParse({
      ...validEntry,
      title: "",
      author: "",
    });

    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.flatten().fieldErrors.title).toBeDefined();
      expect(parsed.error.flatten().fieldErrors.author).toBeDefined();
    }
  });

  it("allows optional content to be empty and normalizes it to null", () => {
    const parsed = readingFormSchema.safeParse({
      ...validEntry,
      currentSection: "",
      descriptionMarkdown: "",
      learningContext: "",
      referenceUrl: "",
      coverImageUrl: "",
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.descriptionMarkdown).toBeNull();
      expect(parsed.data.coverImageUrl).toBeNull();
    }
  });

  it("rejects non-HTTPS reference and cover URLs", () => {
    expect(
      readingFormSchema.safeParse({
        ...validEntry,
        referenceUrl: "http://example.com/book",
      }).success,
    ).toBe(false);
    expect(
      readingFormSchema.safeParse({
        ...validEntry,
        coverImageUrl: "javascript:alert(1)",
      }).success,
    ).toBe(false);
  });
});
