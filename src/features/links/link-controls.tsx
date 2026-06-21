"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";

import {
  deleteCpAccountAction,
  deleteSocialLinkAction,
  reorderCpAccountAction,
  reorderSocialLinkAction,
} from "@/features/links/link.actions";
import { initialLinkFormState } from "@/features/links/link-form-state";

export function LinkControls({
  kind,
  id,
  version,
  label,
  canMoveUp,
  canMoveDown,
}: {
  kind: "social" | "cp";
  id: string;
  version: number;
  label: string;
  canMoveUp: boolean;
  canMoveDown: boolean;
}) {
  const router = useRouter();
  const reorder =
    kind === "social" ? reorderSocialLinkAction : reorderCpAccountAction;
  const remove =
    kind === "social" ? deleteSocialLinkAction : deleteCpAccountAction;
  const [state, reorderAction, pending] = useActionState(
    reorder,
    initialLinkFormState,
  );

  useEffect(() => {
    if (state?.status === "success") router.refresh();
  }, [router, state?.status]);

  return (
    <div className="flex flex-wrap gap-2 border-t border-zinc-800 pt-4">
      <form action={reorderAction}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="version" value={version} />
        <input type="hidden" name="direction" value="up" />
        <button
          type="submit"
          disabled={pending || !canMoveUp}
          className="min-h-10 rounded-md border border-zinc-700 px-3 py-2 text-sm disabled:opacity-40"
        >
          Move up
        </button>
      </form>
      <form action={reorderAction}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="version" value={version} />
        <input type="hidden" name="direction" value="down" />
        <button
          type="submit"
          disabled={pending || !canMoveDown}
          className="min-h-10 rounded-md border border-zinc-700 px-3 py-2 text-sm disabled:opacity-40"
        >
          Move down
        </button>
      </form>
      <form
        action={remove}
        onSubmit={(event) => {
          if (!window.confirm(`Permanently delete “${label}”?`)) {
            event.preventDefault();
          }
        }}
      >
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="version" value={version} />
        <button
          type="submit"
          className="min-h-10 rounded-md border border-red-400/50 px-3 py-2 text-sm font-semibold text-red-300"
        >
          Delete
        </button>
      </form>
      <p
        className={
          state?.status === "error"
            ? "basis-full text-sm text-red-300"
            : "basis-full text-sm text-emerald-300"
        }
        role={state?.status === "error" ? "alert" : "status"}
      >
        {state?.message}
      </p>
    </div>
  );
}
