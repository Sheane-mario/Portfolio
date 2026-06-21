import { ExternalLink } from "lucide-react";

import { MarkdownRenderer } from "@/components/content/markdown-renderer";
import { Badge } from "@/components/ui/badge";
import { BookCover } from "@/features/reading/book-cover";
import type { PublicReadingEntry } from "@/features/reading/reading.repository";

export function BookCard({ book }: { book: PublicReadingEntry }) {
  return (
    <article className="grid gap-6 border border-border bg-surface-1 p-5 sm:grid-cols-[9rem_1fr] sm:p-6">
      <BookCover
        src={book.coverImageUrl}
        alt={`${book.title} book cover`}
        className="w-full max-w-40 sm:max-w-none"
      />
      <div className="min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-chalk">
              {book.title}
            </h2>
            <p className="mt-1 text-sm text-foreground-muted">
              by {book.author}
            </p>
          </div>
          {book.currentSection ? (
            <Badge variant="accent">{book.currentSection}</Badge>
          ) : null}
        </div>

        {book.descriptionMarkdown ? (
          <MarkdownRenderer
            content={book.descriptionMarkdown}
            className="mt-5 max-w-none text-sm"
          />
        ) : null}

        {book.learningContext ? (
          <section className="mt-6 border-l-2 border-accent/60 bg-accent-muted px-4 py-3">
            <h3 className="font-mono text-xs tracking-[0.16em] text-accent-strong uppercase">
              What I am working on
            </h3>
            <MarkdownRenderer
              content={book.learningContext}
              className="mt-3 max-w-none text-sm"
            />
          </section>
        ) : null}

        {book.referenceUrl ? (
          <a
            href={book.referenceUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-accent-strong underline underline-offset-4"
          >
            Book or resource reference
            <ExternalLink aria-hidden="true" className="size-4" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : null}
      </div>
    </article>
  );
}
