"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";

import {
  deleteReadingAction,
  setReadingVisibilityAction,
} from "@/features/reading/reading.actions";
import { initialReadingFormState } from "@/features/reading/reading-form-state";

export function ReadingControls({
  id,
  version,
  title,
  isActive,
}: {
  id: string;
  version: number;
  title: string;
  isActive: boolean;
}) {
  const router = useRouter();
  const [state, visibilityAction, pending] = useActionState(
    setReadingVisibilityAction,
    initialReadingFormState,
  );
  const currentVersion = state?.version ?? version;

  useEffect(() => {
    if (state?.status === "success") router.refresh();
  }, [router, state?.status]);

  return (
    <div className="flex flex-wrap gap-3 border-t border-zinc-800 pt-5">
      <form action={visibilityAction}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="version" value={currentVersion} />
        <input type="hidden" name="isActive" value={String(!isActive)} />
        <button
          type="submit"
          disabled={pending}
          className="min-h-10 rounded-md border border-emerald-400/50 px-3 py-2 text-sm font-semibold text-emerald-200 disabled:opacity-50"
        >
          {isActive ? "Disconnect from portfolio" : "Reconnect to portfolio"}
        </button>
      </form>
      <form
        action={deleteReadingAction}
        onSubmit={(event) => {
          if (
            !window.confirm(
              `Permanently delete “${title}”? This cannot be undone.`,
            )
          ) {
            event.preventDefault();
          }
        }}
      >
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="version" value={currentVersion} />
        <button
          type="submit"
          className="min-h-10 rounded-md border border-red-400/50 px-3 py-2 text-sm font-semibold text-red-300"
        >
          Delete permanently
        </button>
      </form>
      <p
        role={state?.status === "error" ? "alert" : "status"}
        className={
          state?.status === "error"
            ? "basis-full text-sm text-red-300"
            : "basis-full text-sm text-emerald-300"
        }
      >
        {state?.message}
      </p>
    </div>
  );
}
