import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { BlogCard } from "@/features/blog/blog-card";

describe("BlogCard", () => {
  it("renders cover, publication date, excerpt, and detail link", () => {
    const html = renderToStaticMarkup(
      <BlogCard
        post={{
          id: "00000000-0000-4000-8000-000000000001",
          title: "Maintainable Portfolio CMS",
          slug: "maintainable-portfolio-cms",
          excerpt: "A practical architecture note.",
          coverImageUrl: "https://images.example.com/post.webp",
          publishedAt: new Date("2026-06-22T00:00:00.000Z"),
        }}
      />,
    );

    expect(html).toContain("Maintainable Portfolio CMS");
    expect(html).toContain("A practical architecture note.");
    expect(html).toContain("June 22, 2026");
    expect(html).toContain("https://images.example.com/post.webp");
    expect(html).toContain('href="/blog/maintainable-portfolio-cms"');
  });
});
