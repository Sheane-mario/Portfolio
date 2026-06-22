import type { Metadata } from "next";
import { connection } from "next/server";

import { ReadingControls } from "@/features/reading/reading-controls";
import {
  ReadingForm,
  type ReadingEditorValue,
} from "@/features/reading/reading-form";
import { getAdminReading } from "@/features/reading/reading.repository";
import { requireAdmin } from "@/lib/auth/require-admin";

export const metadata: Metadata = {
  title: "Current reading",
};

const newReadingEntry: ReadingEditorValue = {
  title: "",
  author: "",
  currentSection: null,
  descriptionMarkdown: null,
  learningContext: null,
  referenceUrl: null,
  coverImageUrl: null,
  coverImageAltText: "",
  isActive: true,
  displayOrder: 0,
  version: 0,
};

export default async function AdminReadingPage() {
  await connection();
  await requireAdmin();
  const books = await getAdminReading();

  return (
    <div className="grid gap-12">
      <section aria-labelledby="admin-reading-title">
        <p className="font-mono text-sm text-emerald-300">
          ADMIN / CURRENT READING
        </p>
        <h1 id="admin-reading-title" className="mt-3 text-4xl font-semibold">
          Current reading
        </h1>
        <p className="mt-4 max-w-3xl leading-7 text-zinc-400">
          Active entries are live immediately. Disconnecting retains an entry
          privately and does not add it to a completed-reading history.
        </p>

        <details className="mt-8 border border-zinc-800 bg-zinc-900/40 p-5">
          <summary className="cursor-pointer font-semibold text-emerald-200">
            Add book or learning resource
          </summary>
          <div className="mt-6">
            <ReadingForm book={newReadingEntry} />
          </div>
        </details>
      </section>

      <section aria-labelledby="reading-entries-title">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-800 pb-3">
          <h2 id="reading-entries-title" className="text-2xl font-semibold">
            Saved entries
          </h2>
          <p className="text-sm text-zinc-500">
            {books.filter((book) => book.isActive).length} active ·{" "}
            {books.filter((book) => !book.isActive).length} inactive
          </p>
        </div>

        {books.length ? (
          <div className="mt-5 grid gap-4">
            {books.map((book) => (
              <details
                key={book.id}
                className="border border-zinc-800 bg-zinc-900/40 p-5"
              >
                <summary className="cursor-pointer font-semibold">
                  {book.title}
                  <span className="ml-3 text-xs font-normal text-zinc-500">
                    {book.isActive ? "Active · live" : "Inactive · private"} ·{" "}
                    {book.author}
                  </span>
                </summary>
                <div className="mt-6 grid gap-6">
                  <ReadingForm
                    book={{
                      ...book,
                      coverImageAltText: book.coverImage?.altText ?? "",
                    }}
                  />
                  <ReadingControls
                    id={book.id}
                    version={book.version}
                    title={book.title}
                    isActive={book.isActive}
                  />
                </div>
              </details>
            ))}
          </div>
        ) : (
          <p className="mt-5 text-zinc-400">
            No current-reading entries have been added yet.
          </p>
        )}
      </section>
    </div>
  );
}
