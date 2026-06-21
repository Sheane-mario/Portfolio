import { describe, expect, it } from "vitest";

import {
  parseLabelList,
  projectFormSchema,
  slugify,
} from "@/features/projects/project.schemas";

const draft = {
  title: "Portfolio CMS",
  slug: "portfolio-cms",
  summary: "",
  descriptionMarkdown: "",
  repositoryUrl: "",
  demoUrl: "",
  coverImageUrl: "",
  technologies: "Next.js\nTypeScript, next.js",
  status: "DRAFT",
  isFeatured: false,
  displayOrder: "0",
  categoryIds: [],
  seoTitle: "",
  seoDescription: "",
  version: "0",
};

describe("project validation", () => {
  it("creates stable URL slugs and normalized labels", () => {
    expect(slugify("  AI & Evolutionary Search!  ")).toBe(
      "ai-evolutionary-search",
    );
    expect(parseLabelList("Next.js\nTypeScript, next.js")).toEqual([
      "Next.js",
      "TypeScript",
    ]);
  });

  it("allows incomplete drafts and archived records", () => {
    expect(projectFormSchema.safeParse(draft).success).toBe(true);
    expect(
      projectFormSchema.safeParse({ ...draft, status: "ARCHIVED" }).success,
    ).toBe(true);
  });

  it("requires public content and a category before publishing", () => {
    const invalid = projectFormSchema.safeParse({
      ...draft,
      status: "PUBLISHED",
    });

    expect(invalid.success).toBe(false);
    if (!invalid.success) {
      const errors = invalid.error.flatten().fieldErrors;
      expect(errors.summary).toBeDefined();
      expect(errors.descriptionMarkdown).toBeDefined();
      expect(errors.categoryIds).toBeDefined();
    }
  });

  it("validates GitHub, live, and cover URLs", () => {
    expect(
      projectFormSchema.safeParse({
        ...draft,
        repositoryUrl: "https://github.com/example/project",
        demoUrl: "https://example.com",
        coverImageUrl: "https://images.example.com/cover.webp",
      }).success,
    ).toBe(true);

    expect(
      projectFormSchema.safeParse({
        ...draft,
        repositoryUrl: "https://gitlab.com/example/project",
      }).success,
    ).toBe(false);

    expect(
      projectFormSchema.safeParse({
        ...draft,
        coverImageUrl: "javascript:alert(1)",
      }).success,
    ).toBe(false);
  });
});

