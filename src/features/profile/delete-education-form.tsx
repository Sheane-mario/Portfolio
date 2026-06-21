"use client";

import { deleteEducationAction } from "@/features/profile/profile.actions";

export function DeleteEducationForm({
  id,
  version,
  institution,
}: {
  id: string;
  version: number;
  institution: string;
}) {
  return (
    <form
      action={deleteEducationAction}
      onSubmit={(event) => {
        if (
          !window.confirm(
            `Permanently delete the education record for ${institution}?`,
          )
        ) {
          event.preventDefault();
        }
      }}
      className="mt-5 border-t border-zinc-800 pt-5"
    >
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="version" value={version} />
      <button
        type="submit"
        className="min-h-10 rounded-md border border-red-400/50 px-4 py-2 text-sm font-semibold text-red-300 hover:bg-red-400/10"
      >
        Delete permanently
      </button>
    </form>
  );
}

