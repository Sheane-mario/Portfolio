import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import {
  isSolvedStatus,
  solutionStatusLabels,
} from "@/features/math-journal/journal-metadata";
import { getAdminJournalEntries } from "@/features/math-journal/journal.repository";
import { requireAdmin } from "@/lib/auth/require-admin";

export const metadata: Metadata = {
  title: "Math journal",
};

const statusStyles = {
  DRAFT: "border-zinc-600 text-zinc-300",
  PUBLISHED: "border-emerald-500/50 text-emerald-300",
} as const;

export default async function AdminMathJournalPage({
  searchParams,
}: {
  searchParams: Promise<{ deleted?: string; error?: string }>;
}) {
  await connection();
  await requireAdmin();
  const [entries, messages] = await Promise.all([
    getAdminJournalEntries(),
    searchParams,
  ]);

  return (
    <section aria-labelledby="math-journal-admin-title">
      <div className="flex flex-col justify-between gap-5 border-b border-zinc-800 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-sm text-emerald-300">
            ADMIN / MATH JOURNAL
          </p>
          <h1
            id="math-journal-admin-title"
            className="mt-3 text-4xl font-semibold"
          >
            Math problem journal
          </h1>
          <p className="mt-3 max-w-2xl text-zinc-400">
            Draft, preview Markdown and LaTeX, publish, unpublish, and manage
            recreational problem-solving entries.
          </p>
        </div>
        <Link
          href="/admin/math-journal/new"
          className="inline-flex min-h-11 items-center justify-center rounded-md bg-emerald-300 px-5 py-3 text-sm font-semibold text-zinc-950"
        >
          New journal entry
        </Link>
      </div>

      {messages.deleted ? (
        <p className="mt-5 text-sm text-emerald-300" role="status">
          Journal entry deleted.
        </p>
      ) : null}
      {messages.error ? (
        <p className="mt-5 text-sm text-red-300" role="alert">
          The entry could not be deleted because the editor was stale or the
          request was invalid.
        </p>
      ) : null}

      {entries.length ? (
        <div className="mt-7 overflow-x-auto border border-zinc-800">
          <table className="w-full min-w-[62rem] border-collapse text-left text-sm">
            <thead className="bg-zinc-900 text-zinc-400">
              <tr>
                <th className="px-4 py-3 font-medium">Entry</th>
                <th className="px-4 py-3 font-medium">Publishing</th>
                <th className="px-4 py-3 font-medium">Problem</th>
                <th className="px-4 py-3 font-medium">Disclosures</th>
                <th className="px-4 py-3 font-medium">Updated</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id} className="border-t border-zinc-800">
                  <td className="px-4 py-4">
                    <p className="font-semibold text-zinc-100">{entry.title}</p>
                    <p className="mt-1 font-mono text-xs text-zinc-500">
                      /math-journal/{entry.slug}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex border px-2 py-1 font-mono text-xs ${statusStyles[entry.status]}`}
                    >
                      {entry.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-zinc-400">
                    <p>{isSolvedStatus(entry.solutionStatus) ? "Solved" : "Unsolved"}</p>
                    <p className="mt-1 text-xs text-zinc-500">
                      {solutionStatusLabels[entry.solutionStatus]}
                    </p>
                  </td>
                  <td className="px-4 py-4 text-zinc-400">
                    <p>
                      Official answer:{" "}
                      {entry.answerAvailability === "AVAILABLE" ? "yes" : "no"}
                    </p>
                    <p>AI-assisted: {entry.aiAssistanceUsed ? "yes" : "no"}</p>
                  </td>
                  <td className="px-4 py-4 text-zinc-400">
                    {entry.updatedAt.toLocaleDateString("en", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex gap-3">
                      <Link
                        href={`/admin/math-journal/${entry.id}/edit`}
                        className="font-semibold text-emerald-300 underline underline-offset-4"
                      >
                        Edit
                      </Link>
                      {entry.status === "PUBLISHED" ? (
                        <Link
                          href={`/math-journal/${entry.slug}`}
                          className="text-zinc-300 underline underline-offset-4"
                        >
                          View live
                        </Link>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-7 border border-dashed border-zinc-700 p-10 text-center">
          <h2 className="text-xl font-semibold">No journal entries yet</h2>
          <p className="mt-2 text-zinc-400">
            Create a private draft to begin recording a problem.
          </p>
        </div>
      )}
    </section>
  );
}
