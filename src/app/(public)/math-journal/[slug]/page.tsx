import type { Metadata } from "next";
import { ArrowLeft, ExternalLink } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { MarkdownRenderer } from "@/components/content/markdown-renderer";
import { SectionContainer } from "@/components/sections/section-container";
import { Badge } from "@/components/ui/badge";
import { JournalDisclaimer } from "@/features/math-journal/journal-disclaimer";
import {
  isSolvedStatus,
  solutionStatusLabels,
} from "@/features/math-journal/journal-metadata";
import { getPublicJournalEntry } from "@/features/math-journal/journal.repository";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const entry = await getPublicJournalEntry(slug);

  if (!entry) return { title: "Journal entry not found" };

  return {
    title: entry.seoTitle ?? entry.title,
    description: entry.seoDescription ?? entry.excerpt ?? undefined,
  };
}

function JournalSection({
  title,
  content,
}: {
  title: string;
  content: string | null;
}) {
  if (!content) return null;

  return (
    <section className="border-t border-border pt-8">
      <h2 className="font-serif text-2xl font-semibold text-chalk">{title}</h2>
      <MarkdownRenderer
        content={content}
        enableMath
        className="mt-5 max-w-none"
      />
    </section>
  );
}

export default async function MathJournalDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const entry = await getPublicJournalEntry(slug);
  if (!entry) notFound();

  const solved = isSolvedStatus(entry.solutionStatus);

  return (
    <>
      <SectionContainer container="reading" className="pb-10">
        <Link
          href="/math-journal"
          className="inline-flex items-center gap-2 text-sm font-semibold text-accent-strong underline underline-offset-4"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Math journal
        </Link>

        <div className="mt-9 flex flex-wrap gap-2">
          <Badge variant={solved ? "success" : "warning"}>
            {solved ? "Solved" : "Unsolved"}
          </Badge>
          <Badge>{solutionStatusLabels[entry.solutionStatus]}</Badge>
          {entry.aiAssistanceUsed ? <Badge variant="info">AI-assisted</Badge> : null}
        </div>
        <h1 className="mt-6 font-serif text-4xl leading-tight font-semibold text-chalk sm:text-5xl">
          {entry.title}
        </h1>
        {entry.excerpt ? (
          <p className="mt-5 text-lg leading-8 text-foreground-muted">
            {entry.excerpt}
          </p>
        ) : null}
        {entry.publishedAt ? (
          <p className="mt-5 text-sm text-foreground-subtle">
            Published{" "}
            <time dateTime={entry.publishedAt.toISOString()}>
              {entry.publishedAt.toLocaleDateString("en", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </time>
          </p>
        ) : null}

        <div className="mt-8">
          <JournalDisclaimer compact />
        </div>
      </SectionContainer>

      <div className="border-y border-border bg-surface-1/35">
        <SectionContainer container="reading">
          <section className="grid gap-5 border border-border bg-surface-1 p-5 sm:grid-cols-2">
            <div>
              <h2 className="font-mono text-xs tracking-[0.16em] text-accent-strong uppercase">
                Source
              </h2>
              {entry.sourceName ? (
                <p className="mt-2 text-sm text-foreground-muted">
                  {entry.sourceName}
                </p>
              ) : (
                <p className="mt-2 text-sm text-foreground-subtle">
                  No external source supplied.
                </p>
              )}
              {entry.sourceUrl ? (
                <a
                  href={entry.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-accent-strong underline underline-offset-4"
                >
                  Open source
                  <ExternalLink aria-hidden="true" className="size-4" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : null}
            </div>
            <div>
              <h2 className="font-mono text-xs tracking-[0.16em] text-accent-strong uppercase">
                Official answer
              </h2>
              <p className="mt-2 text-sm text-foreground-muted">
                {entry.answerAvailability === "AVAILABLE"
                  ? "An official or reference answer exists."
                  : "No official answer is known or available."}
              </p>
            </div>
          </section>

          <div className="mt-10 grid gap-10">
            <JournalSection title="Problem" content={entry.problemMarkdown} />
            <JournalSection title="My approach" content={entry.approachMarkdown} />
            <JournalSection
              title="Current challenges"
              content={entry.challengesMarkdown}
            />
            <JournalSection
              title={solved ? "My solution" : "Current progress"}
              content={entry.solutionMarkdown}
            />
            {entry.answerAvailability === "AVAILABLE" ? (
              <JournalSection
                title="Official answer notes"
                content={entry.referenceAnswerMarkdown}
              />
            ) : null}

            <section className="border-t border-border pt-8">
              <h2 className="font-serif text-2xl font-semibold text-chalk">
                AI assistance
              </h2>
              {entry.aiAssistanceUsed ? (
                <div className="mt-5 grid gap-5">
                  <p className="leading-7 text-foreground-muted">
                    AI assistance was used
                    {entry.aiToolName ? ` via ${entry.aiToolName}` : ""}.
                    {entry.aiRoleSummary ? ` ${entry.aiRoleSummary}` : ""}
                  </p>
                  {entry.aiApproachMarkdown ? (
                    <MarkdownRenderer
                      content={entry.aiApproachMarkdown}
                      enableMath
                      className="max-w-none"
                    />
                  ) : null}
                </div>
              ) : (
                <p className="mt-4 text-foreground-muted">
                  No AI assistance was used for this entry.
                </p>
              )}
            </section>

            <JournalSection
              title="Elegance assessment"
              content={entry.eleganceAssessmentMarkdown}
            />
            <JournalSection
              title="My perspective"
              content={entry.alternativePerspectiveMarkdown}
            />
            <JournalSection
              title="Comparative assessment"
              content={entry.comparativeAssessmentMarkdown}
            />
            <JournalSection
              title="Reflection"
              content={entry.conclusionMarkdown}
            />
          </div>

          {entry.topics.length ? (
            <aside className="mt-10 border-t border-border pt-6">
              <h2 className="font-mono text-xs tracking-[0.16em] text-accent-strong uppercase">
                Topics
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {entry.topics.map((topic) => (
                  <Badge key={topic}>{topic}</Badge>
                ))}
              </div>
            </aside>
          ) : null}
        </SectionContainer>
      </div>
    </>
  );
}
