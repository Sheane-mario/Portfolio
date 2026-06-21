import type { Metadata } from "next";
import { connection } from "next/server";

import {
  JournalForm,
  type JournalEditorValue,
} from "@/features/math-journal/journal-form";
import { requireAdmin } from "@/lib/auth/require-admin";

export const metadata: Metadata = {
  title: "New math journal entry",
};

const newEntry: JournalEditorValue = {
  title: "",
  slug: "",
  excerpt: null,
  sourceName: null,
  sourceUrl: null,
  problemMarkdown: null,
  approachMarkdown: null,
  challengesMarkdown: null,
  solutionMarkdown: null,
  solutionStatus: "UNSOLVED",
  officialAnswerExists: false,
  officialAnswerMarkdown: null,
  aiAssistanceUsed: false,
  aiToolName: null,
  aiRoleSummary: null,
  aiApproachMarkdown: null,
  eleganceAssessmentMarkdown: null,
  myPerspectiveMarkdown: null,
  comparativeAssessmentMarkdown: null,
  reflectionMarkdown: null,
  topics: [],
  status: "DRAFT",
  seoTitle: null,
  seoDescription: null,
  version: 0,
};

export default async function NewMathJournalEntryPage() {
  await connection();
  await requireAdmin();

  return (
    <section aria-labelledby="new-journal-entry-title">
      <p className="font-mono text-sm text-emerald-300">
        ADMIN / MATH JOURNAL / NEW
      </p>
      <h1
        id="new-journal-entry-title"
        className="mt-3 text-4xl font-semibold"
      >
        New journal entry
      </h1>
      <p className="mt-4 mb-9 max-w-3xl leading-7 text-zinc-400">
        Start privately, use the shared Markdown and LaTeX previews, and publish
        only when the problem and disclosure fields are ready.
      </p>
      <JournalForm entry={newEntry} />
    </section>
  );
}
