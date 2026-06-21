import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { z } from "zod";

import { DeleteJournalEntryForm } from "@/features/math-journal/delete-journal-entry-form";
import {
  JournalForm,
  type JournalEditorValue,
} from "@/features/math-journal/journal-form";
import { getAdminJournalEntry } from "@/features/math-journal/journal.repository";
import { requireAdmin } from "@/lib/auth/require-admin";

export const metadata: Metadata = {
  title: "Edit math journal entry",
};

export default async function EditMathJournalEntryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  await connection();
  await requireAdmin();
  const { id } = await params;

  if (!z.string().uuid().safeParse(id).success) notFound();

  const [entry, messages] = await Promise.all([
    getAdminJournalEntry(id),
    searchParams,
  ]);
  if (!entry) notFound();

  const editorValue: JournalEditorValue = {
    id: entry.id,
    title: entry.title,
    slug: entry.slug,
    excerpt: entry.excerpt,
    sourceName: entry.sourceName,
    sourceUrl: entry.sourceUrl,
    problemMarkdown: entry.problemMarkdown,
    approachMarkdown: entry.approachMarkdown,
    challengesMarkdown: entry.challengesMarkdown,
    solutionMarkdown: entry.solutionMarkdown,
    solutionStatus: entry.solutionStatus,
    officialAnswerExists: entry.answerAvailability === "AVAILABLE",
    officialAnswerMarkdown: entry.referenceAnswerMarkdown,
    aiAssistanceUsed: entry.aiAssistanceUsed,
    aiToolName: entry.aiToolName,
    aiRoleSummary: entry.aiRoleSummary,
    aiApproachMarkdown: entry.aiApproachMarkdown,
    eleganceAssessmentMarkdown: entry.eleganceAssessmentMarkdown,
    myPerspectiveMarkdown: entry.alternativePerspectiveMarkdown,
    comparativeAssessmentMarkdown: entry.comparativeAssessmentMarkdown,
    reflectionMarkdown: entry.conclusionMarkdown,
    topics: entry.topics,
    status: entry.status,
    seoTitle: entry.seoTitle,
    seoDescription: entry.seoDescription,
    version: entry.version,
  };

  return (
    <section aria-labelledby="edit-journal-entry-title">
      <div className="flex flex-col justify-between gap-5 border-b border-zinc-800 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-sm text-emerald-300">
            ADMIN / MATH JOURNAL / EDIT
          </p>
          <h1
            id="edit-journal-entry-title"
            className="mt-3 text-4xl font-semibold"
          >
            {entry.title}
          </h1>
          <p className="mt-3 text-zinc-400">
            Status: {entry.status.toLocaleLowerCase("en-US")}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {entry.status === "PUBLISHED" ? (
            <Link
              href={`/math-journal/${entry.slug}`}
              className="inline-flex min-h-10 items-center rounded-md border border-zinc-700 px-4 py-2 text-sm font-semibold"
            >
              View live
            </Link>
          ) : null}
          <DeleteJournalEntryForm
            id={entry.id}
            version={entry.version}
            title={entry.title}
          />
        </div>
      </div>

      {messages.created ? (
        <p className="mt-5 text-sm text-emerald-300" role="status">
          Journal entry created. Continue editing below.
        </p>
      ) : null}

      <div className="mt-9">
        <JournalForm entry={editorValue} />
      </div>
    </section>
  );
}
