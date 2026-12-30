"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { saveCategoryAction } from "@/features/projects/category.actions";
import {
  initialCategoryFormState,
  type CategoryFormState,
} from "@/features/projects/category-form-state";
import { slugify } from "@/features/projects/category.schemas";

export type CategoryEditorValue = {
  id?: string;
  name: string;
  slug: string;
  description: string | null;
  displayOrder: number;
  isActive: boolean;
  version: number;
};

function FieldError({
  errors,
  name,
}: {
  errors: Record<string, string[] | undefined>;
  name: string;
}) {
  return errors[name]?.map((error) => (
    <p key={error} className="admin-field-error">
      {error}
    </p>
  ));
}

export function CategoryForm({ category }: { category: CategoryEditorValue }) {
  const router = useRouter();
  const [name, setName] = useState(category.name);
  const [slug, setSlug] = useState(category.slug);
  const [slugEdited, setSlugEdited] = useState(Boolean(category.id));
  const [description, setDescription] = useState(category.description ?? "");
  const [displayOrder, setDisplayOrder] = useState(
    String(category.displayOrder),
  );
  const [isActive, setIsActive] = useState(category.isActive);
  const [state, formAction, pending] = useActionState(
    async (previousState: CategoryFormState, formData: FormData) => {
      const nextState = await saveCategoryAction(previousState, formData);
      if (!category.id && nextState.status === "success") {
        setName("");
        setSlug("");
        setSlugEdited(false);
        setDescription("");
        setDisplayOrder("0");
        setIsActive(true);
      }
      return nextState;
    },
    initialCategoryFormState,
  );
  const errors = state?.errors ?? {};
  const currentVersion = state?.version ?? category.version;

  useEffect(() => {
    if (state?.status === "success") {
      router.refresh();
    }
  }, [router, state]);

  const idPrefix = category.id ?? "new-category";

  return (
    <form action={formAction} className="grid gap-5">
      {category.id ? (
        <input type="hidden" name="id" value={category.id} />
      ) : null}
      <input type="hidden" name="version" value={currentVersion} />

      <div className="grid gap-5 md:grid-cols-2">
        <div className="admin-field">
          <label htmlFor={`${idPrefix}-name`}>Name</label>
          <input
            id={`${idPrefix}-name`}
            name="name"
            value={name}
            maxLength={160}
            required
            onChange={(event) => {
              const nextName = event.target.value;
              setName(nextName);
              if (!slugEdited) setSlug(slugify(nextName));
            }}
          />
          <FieldError errors={errors} name="name" />
        </div>

        <div className="admin-field">
          <label htmlFor={`${idPrefix}-slug`}>Slug</label>
          <input
            id={`${idPrefix}-slug`}
            name="slug"
            value={slug}
            maxLength={120}
            required
            onChange={(event) => {
              setSlugEdited(true);
              setSlug(event.target.value);
            }}
          />
          <p className="admin-field-description">
            Filter URL: /projects?category={slug || "category-slug"}
          </p>
          <FieldError errors={errors} name="slug" />
        </div>
      </div>

      <div className="admin-field">
        <label htmlFor={`${idPrefix}-description`}>Description (optional)</label>
        <textarea
          id={`${idPrefix}-description`}
          name="description"
          value={description}
          maxLength={2000}
          rows={2}
          onChange={(event) => setDescription(event.target.value)}
        />
        <FieldError errors={errors} name="description" />
      </div>

      <div className="grid gap-5 sm:grid-cols-[10rem_1fr] sm:items-end">
        <div className="admin-field">
          <label htmlFor={`${idPrefix}-displayOrder`}>Display order</label>
          <input
            id={`${idPrefix}-displayOrder`}
            name="displayOrder"
            type="number"
            min={0}
            max={100000}
            value={displayOrder}
            onChange={(event) => setDisplayOrder(event.target.value)}
          />
          <FieldError errors={errors} name="displayOrder" />
        </div>

        <label className="flex min-h-11 items-center gap-3 text-sm font-medium text-zinc-200">
          <input
            name="isActive"
            type="checkbox"
            checked={isActive}
            onChange={(event) => setIsActive(event.target.checked)}
          />
          Active (available for new project assignments and public filtering)
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="min-h-10 rounded-md bg-emerald-300 px-4 py-2 text-sm font-semibold text-zinc-950 disabled:opacity-50"
        >
          {pending
            ? "Saving…"
            : category.id
              ? "Save category"
              : "Create category"}
        </button>

        {state?.message ? (
          <p
            role={state.status === "error" ? "alert" : "status"}
            className={
              state.status === "error"
                ? "text-sm text-red-300"
                : "text-sm text-emerald-300"
            }
          >
            {state.message}
          </p>
        ) : null}
      </div>
    </form>
  );
}
