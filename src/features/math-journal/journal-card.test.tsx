import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { JournalCard } from "@/features/math-journal/journal-card";

describe("JournalCard", () => {
  it("renders solved state, disclosure, source, and detail link", () => {
    const html = renderToStaticMarkup(
      <JournalCard
        entry={{
          id: "00000000-0000-4000-8000-000000000001",
          title: "Odd numbers and squares",
          slug: "odd-numbers-and-squares",
          excerpt: "A geometric identity.",
          sourceName: "Notebook prompt",
          solutionStatus: "SOLVED_WITH_ASSISTANCE",
          answerAvailability: "AVAILABLE",
          aiAssistanceUsed: true,
          topics: ["Algebra", "Proof"],
          publishedAt: new Date("2026-01-20T00:00:00.000Z"),
        }}
      />,
    );

    expect(html).toContain("Solved");
    expect(html).toContain("AI-assisted");
    expect(html).toContain("Notebook prompt");
    expect(html).toContain('href="/math-journal/odd-numbers-and-squares"');
  });

  it("summarizes in-progress entries as unsolved", () => {
    const html = renderToStaticMarkup(
      <JournalCard
        entry={{
          id: "00000000-0000-4000-8000-000000000001",
          title: "Open exploration",
          slug: "open-exploration",
          excerpt: null,
          sourceName: null,
          solutionStatus: "IN_PROGRESS",
          answerAvailability: "NOT_AVAILABLE",
          aiAssistanceUsed: false,
          topics: [],
          publishedAt: new Date("2026-01-20T00:00:00.000Z"),
        }}
      />,
    );

    expect(html).toContain("Unsolved");
    expect(html).toContain("In progress");
  });
});
