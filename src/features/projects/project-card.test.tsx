import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ProjectCard } from "@/features/projects/project-card";

describe("ProjectCard", () => {
  it("renders project identity, categories, technologies, and detail link", () => {
    const html = renderToStaticMarkup(
      <ProjectCard
        project={{
          id: "00000000-0000-4000-8000-000000000001",
          title: "Evolutionary Search",
          slug: "evolutionary-search",
          summary: "A search experiment.",
          coverImageUrl: null,
          technologies: ["TypeScript", "PostgreSQL"],
          isFeatured: true,
          publishedAt: new Date("2026-01-01T00:00:00.000Z"),
          categories: [
            {
              category: {
                id: "00000000-0000-4000-8000-000000000002",
                name: "Research",
                slug: "research",
              },
            },
          ],
        }}
      />,
    );

    expect(html).toContain("Evolutionary Search");
    expect(html).toContain("Research");
    expect(html).toContain("TypeScript");
    expect(html).toContain('href="/projects/evolutionary-search"');
    expect(html).toContain("Featured");
  });
});

