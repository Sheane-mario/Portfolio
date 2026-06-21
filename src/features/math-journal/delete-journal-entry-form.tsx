"use client";

import { deleteJournalEntryAction } from "@/features/math-journal/journal.actions";

export function DeleteJournalEntryForm({
  id,
  version,
  title,
}: {
  id: string;
  version: number;
  title: string;
}) {
  return (
    <form
      action={deleteJournalEntryAction}
      onSubmit={(event) => {
        if (!window.confirm(`Permanently delete “${title}”?`)) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="version" value={version} />
      <button
        type="submit"
        className="min-h-10 rounded-md border border-red-400/50 px-4 py-2 text-sm font-semibold text-red-300 hover:bg-red-400/10"
      >
        Delete entry
      </button>
    </form>
  );
}
