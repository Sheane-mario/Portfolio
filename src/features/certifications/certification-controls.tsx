"use client";

import {
  deleteCertificationAction,
  hideCertificationAction,
} from "@/features/certifications/certification.actions";

export function CertificationControls({
  id,
  version,
  title,
  isPublished,
}: {
  id: string;
  version: number;
  title: string;
  isPublished: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-3">
      {isPublished ? (
        <form
          action={hideCertificationAction}
          onSubmit={(event) => {
            if (
              !window.confirm(
                `Hide “${title}” from the public certifications page?`,
              )
            ) {
              event.preventDefault();
            }
          }}
        >
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="version" value={version} />
          <button
            type="submit"
            className="min-h-10 rounded-md border border-amber-400/50 px-4 py-2 text-sm font-semibold text-amber-300 hover:bg-amber-400/10"
          >
            Hide
          </button>
        </form>
      ) : null}

      <form
        action={deleteCertificationAction}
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
          Delete
        </button>
      </form>
    </div>
  );
}
