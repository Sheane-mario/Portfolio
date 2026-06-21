import { describe, expect, it } from "vitest";

import {
  journalFormSchema,
  parseTopics,
  slugifyJournal,
} from "@/features/math-journal/journal.schemas";

const draft = {
  title: "Odd numbers and squares",
  slug: "odd-numbers-and-squares",
  excerpt: "",
  sourceName: "",
  sourceUrl: "",
  problemMarkdown: "",
  approachMarkdown: "",
  challengesMarkdown: "",
  solutionMarkdown: "",
  solutionStatus: "UNSOLVED",
  officialAnswerExists: false,
  officialAnswerMarkdown: "",
  aiAssistanceUsed: false,
  aiToolName: "",
  aiRoleSummary: "",
  aiApproachMarkdown: "",
  eleganceAssessmentMarkdown: "",
  myPerspectiveMarkdown: "",
  comparativeAssessmentMarkdown: "",
  reflectionMarkdown: "",
  topics: "Algebra\nProof, algebra",
  status: "DRAFT",
  seoTitle: "",
  seoDescription: "",
  version: "0",
};

describe("math journal validation", () => {
  it("normalizes slugs and topic labels", () => {
    expect(slugifyJournal("  Fermat & Friends!  ")).toBe("fermat-friends");
    expect(parseTopics("Algebra\nProof, algebra")).toEqual([
      "Algebra",
      "Proof",
    ]);
  });

  it("allows incomplete private drafts", () => {
    expect(journalFormSchema.safeParse(draft).success).toBe(true);
  });

  it("requires an excerpt and problem before publishing", () => {
    const parsed = journalFormSchema.safeParse({
      ...draft,
      status: "PUBLISHED",
    });

    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const errors = parsed.error.flatten().fieldErrors;
      expect(errors.excerpt).toBeDefined();
      expect(errors.problemMarkdown).toBeDefined();
    }
  });

  it("requires a solution for solved entries", () => {
    const parsed = journalFormSchema.safeParse({
      ...draft,
      status: "PUBLISHED",
      excerpt: "A short summary.",
      problemMarkdown: "Show that $x=x$.",
      solutionStatus: "SOLVED_INDEPENDENTLY",
    });

    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(
        parsed.error.flatten().fieldErrors.solutionMarkdown,
      ).toBeDefined();
    }
  });

  it("requires honest AI disclosure and rejects independent status", () => {
    const parsed = journalFormSchema.safeParse({
      ...draft,
      status: "PUBLISHED",
      excerpt: "A short summary.",
      problemMarkdown: "Show that $x=x$.",
      solutionMarkdown: "Reflexivity.",
      solutionStatus: "SOLVED_INDEPENDENTLY",
      aiAssistanceUsed: true,
    });

    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const errors = parsed.error.flatten().fieldErrors;
      expect(errors.solutionStatus).toBeDefined();
      expect(errors.aiRoleSummary).toBeDefined();
    }
  });

  it("requires a named source for a source URL", () => {
    const parsed = journalFormSchema.safeParse({
      ...draft,
      sourceUrl: "https://example.com/problem",
    });

    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.flatten().fieldErrors.sourceName).toBeDefined();
    }
  });
});
