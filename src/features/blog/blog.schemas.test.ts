import { describe, expect, it } from "vitest";

import {
  blogFormSchema,
  slugifyBlog,
} from "@/features/blog/blog.schemas";

const draft = {
  title: "Maintainable portfolio",
  slug: "maintainable-portfolio",
  excerpt: "",
  bodyMarkdown: "",
  coverImageUrl: "",
  status: "DRAFT",
  publishedAt: "",
  seoTitle: "",
  seoDescription: "",
  version: "0",
};

describe("blog validation", () => {
  it("generates stable slugs", () => {
    expect(slugifyBlog("  TypeScript & Data!  ")).toBe("typescript-data");
  });

  it("allows incomplete drafts and archives", () => {
    expect(blogFormSchema.safeParse(draft).success).toBe(true);
    expect(
      blogFormSchema.safeParse({ ...draft, status: "ARCHIVED" }).success,
    ).toBe(true);
  });

  it("requires excerpt and Markdown body before publishing", () => {
    const parsed = blogFormSchema.safeParse({
      ...draft,
      status: "PUBLISHED",
    });

    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const errors = parsed.error.flatten().fieldErrors;
      expect(errors.excerpt).toBeDefined();
      expect(errors.bodyMarkdown).toBeDefined();
    }
  });

  it("accepts publication time, SEO metadata, and an HTTPS cover", () => {
    const parsed = blogFormSchema.safeParse({
      ...draft,
      excerpt: "A short summary.",
      bodyMarkdown: "## Article\n\nA complete post.",
      coverImageUrl: "https://images.example.com/post.webp",
      status: "PUBLISHED",
      publishedAt: "2026-06-22T10:30",
      seoTitle: "Maintainable Portfolio CMS",
      seoDescription: "A practical guide to a maintainable portfolio.",
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.publishedAt).toBeInstanceOf(Date);
    }
  });

  it("rejects unsafe cover URLs and invalid publication dates", () => {
    expect(
      blogFormSchema.safeParse({
        ...draft,
        coverImageUrl: "javascript:alert(1)",
      }).success,
    ).toBe(false);
    expect(
      blogFormSchema.safeParse({
        ...draft,
        publishedAt: "not-a-date",
      }).success,
    ).toBe(false);
  });
});
