import { describe, expect, it } from "vitest";

import {
  educationFormSchema,
  parseStringList,
  profileFormSchema,
} from "@/features/profile/profile.schemas";

describe("profile and about validation", () => {
  it("normalizes comma and newline separated interests", () => {
    expect(parseStringList("AI/ML\nResearch, ai/ml\n  Mathematics ")).toEqual([
      "AI/ML",
      "Research",
      "Mathematics",
    ]);
  });

  it("accepts HTTPS profile images and rejects unsafe protocols", () => {
    const base = {
      fullName: "Ada Example",
      professionalHeadline: "Research engineer",
      shortBio: "A concise biography.",
      location: "",
      mainInterests: "AI/ML\nResearch",
      version: "1",
    };

    expect(
      profileFormSchema.safeParse({
        ...base,
        profileImageUrl: "https://images.example.com/portrait.jpg",
      }).success,
    ).toBe(true);
    expect(
      profileFormSchema.safeParse({
        ...base,
        profileImageUrl: "javascript:alert(1)",
      }).success,
    ).toBe(false);
  });

  it("enforces education date consistency", () => {
    const base = {
      institution: "Example University",
      qualification: "BSc",
      fieldOfStudy: "",
      location: "",
      startDate: "2024-01-01",
      descriptionMarkdown: "",
      institutionUrl: "",
      isActive: true,
      displayOrder: "0",
      version: "1",
    };

    expect(
      educationFormSchema.safeParse({
        ...base,
        endDate: "2023-01-01",
        isCurrent: false,
      }).success,
    ).toBe(false);
    expect(
      educationFormSchema.safeParse({
        ...base,
        endDate: "",
        isCurrent: true,
      }).success,
    ).toBe(true);
  });
});

