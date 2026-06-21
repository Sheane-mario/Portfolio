import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { BookCard } from "@/features/reading/book-card";

describe("BookCard", () => {
  it("renders book identity, progress, description, and current work", () => {
    const html = renderToStaticMarkup(
      <BookCard
        book={{
          id: "00000000-0000-4000-8000-000000000001",
          title: "Designing Data-Intensive Applications",
          author: "Martin Kleppmann",
          currentSection: "Part I",
          descriptionMarkdown: "A guide to **data systems**.",
          learningContext: "Applying reliability ideas to the portfolio.",
          referenceUrl: "https://dataintensive.net/",
          coverImageUrl: null,
          isActive: true,
          displayOrder: 0,
          version: 1,
          createdAt: new Date("2026-01-01T00:00:00.000Z"),
          updatedAt: new Date("2026-01-01T00:00:00.000Z"),
        }}
      />,
    );

    expect(html).toContain("Designing Data-Intensive Applications");
    expect(html).toContain("Martin Kleppmann");
    expect(html).toContain("Part I");
    expect(html).toContain("<strong>data systems</strong>");
    expect(html).toContain("What I am working on");
    expect(html).toContain("https://dataintensive.net/");
  });
});
