"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";

import { deleteCategoryAction } from "@/features/projects/category.actions";
import { initialCategoryFormState } from "@/features/projects/category-form-state";

export function DeleteCategoryForm({
  id,
  version,
  name,
  projectCount,
}: {
  id: string;
  version: number;
  name: string;
  projectCount: number;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    deleteCategoryAction,
    initialCategoryFormState,
  );

  useEffect(() => {
    if (state?.status === "success") {
      router.refresh();
    }
  }, [router, state?.status]);

  const isAssigned = projectCount > 0;
  const plural = projectCount === 1 ? "project" : "projects";

  return (
    <div className="flex flex-wrap items-center gap-4 border-t border-zinc-800 pt-4">
      <form
        action={formAction}
        onSubmit={(event) => {
          if (
            isAssigned ||
            !window.confirm(`Permanently delete category “${name}”?`)
          ) {
            event.preventDefault();
          }
        }}
      >
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="version" value={version} />
        <button
          type="submit"
          disabled={pending || isAssigned}
          className="min-h-10 rounded-md border border-red-400/50 px-3 py-2 text-sm font-semibold text-red-300 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {pending ? "Deleting…" : "Delete category"}
        </button>
      </form>

      {isAssigned ? (
        <p className="text-xs text-zinc-400">
          Assigned to {projectCount} {plural}. Detach it from all projects
          before deleting.
        </p>
      ) : null}

      {state?.message ? (
        <p
          role={state.status === "error" ? "alert" : "status"}
          className={
            state.status === "error"
              ? "basis-full text-sm text-red-300"
              : "basis-full text-sm text-emerald-300"
          }
        >
          {state.message}
        </p>
      ) : null}
    </div>
  );
}
