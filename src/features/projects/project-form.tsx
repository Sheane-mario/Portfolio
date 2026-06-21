"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { SafeMarkdown } from "@/components/content/safe-markdown";
import { saveProjectAction } from "@/features/projects/project.actions";
import {
  initialProjectFormState,
} from "@/features/projects/project-form-state";
import { slugify } from "@/features/projects/project.schemas";

export type ProjectEditorValue = {
  id?: string;
  title: string;
  slug: string;
  summary: string | null;
  descriptionMarkdown: string | null;
  repositoryUrl: string | null;
  demoUrl: string | null;
  coverImageUrl: string | null;
  technologies: string[];
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  isFeatured: boolean;
  displayOrder: number;
  seoTitle: string | null;
  seoDescription: string | null;
  categoryIds: string[];
  version: number;
};

type CategoryOption = {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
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

export function ProjectForm({
  project,
  categories,
}: {
  project: ProjectEditorValue;
  categories: CategoryOption[];
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    saveProjectAction,
    initialProjectFormState,
  );
  const errors = state?.errors ?? {};
  const dirty = useRef(false);
  const [title, setTitle] = useState(project.title);
  const [slug, setSlug] = useState(project.slug);
  const [slugEdited, setSlugEdited] = useState(Boolean(project.id));
  const [markdown, setMarkdown] = useState(
    project.descriptionMarkdown ?? "",
  );
  const [coverImageUrl, setCoverImageUrl] = useState(
    project.coverImageUrl ?? "",
  );
  const [status, setStatus] = useState(project.status);
  const currentVersion = state?.version ?? project.version;

  useEffect(() => {
    if (state?.status === "success") {
      dirty.current = false;
      router.refresh();
    }
  }, [router, state?.status]);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty.current) event.preventDefault();
    };

    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  return (
    <form
      action={formAction}
      onChange={() => {
        dirty.current = true;
      }}
      onSubmit={(event) => {
        if (
          project.status === "PUBLISHED" &&
          status !== "PUBLISHED" &&
          !window.confirm(
            status === "ARCHIVED"
              ? "Archive this project? It will disappear from public pages but remain editable."
              : "Return this project to draft? It will disappear from public pages.",
          )
        ) {
          event.preventDefault();
        }
      }}
      className="grid gap-8"
    >
      {project.id ? <input type="hidden" name="id" value={project.id} /> : null}
      <input type="hidden" name="version" value={currentVersion} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="grid gap-6">
          <div className="admin-field">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              name="title"
              value={title}
              maxLength={160}
              required
              onChange={(event) => {
                const nextTitle = event.target.value;
                setTitle(nextTitle);
                if (!slugEdited) setSlug(slugify(nextTitle));
              }}
            />
            <FieldError errors={errors} name="title" />
          </div>

          <div className="admin-field">
            <label htmlFor="slug">Slug</label>
            <input
              id="slug"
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
              Public URL: /projects/{slug || "your-project"}
              {project.status === "PUBLISHED"
                ? " — changing a published slug can break existing links."
                : ""}
            </p>
            <FieldError errors={errors} name="slug" />
          </div>

          <div className="admin-field">
            <label htmlFor="summary">Summary</label>
            <textarea
              id="summary"
              name="summary"
              defaultValue={project.summary ?? ""}
              maxLength={500}
              rows={4}
            />
            <p className="admin-field-description">
              Required before publication and used on project cards.
            </p>
            <FieldError errors={errors} name="summary" />
          </div>
        </div>

        <aside className="grid content-start gap-5 border border-zinc-800 bg-zinc-900/40 p-5">
          <div className="admin-field">
            <label htmlFor="status">Status</label>
            <select
              id="status"
              name="status"
              value={status}
              onChange={(event) =>
                setStatus(
                  event.target.value as ProjectEditorValue["status"],
                )
              }
            >
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
              <option value="ARCHIVED">Archived</option>
            </select>
            <p className="admin-field-description">
              Only Published projects are visible publicly.
            </p>
          </div>

          <div className="admin-field">
            <label htmlFor="displayOrder">Display order</label>
            <input
              id="displayOrder"
              name="displayOrder"
              type="number"
              min={0}
              defaultValue={project.displayOrder}
            />
          </div>

          <label className="flex items-center gap-3 text-sm font-medium">
            <input
              name="isFeatured"
              type="checkbox"
              defaultChecked={project.isFeatured}
            />
            Feature on the homepage
          </label>

          <div>
            <p className="text-sm font-semibold text-zinc-100">Categories</p>
            <div className="mt-3 grid gap-2">
              {categories.map((category) => (
                <label
                  key={category.id}
                  className="flex items-start gap-3 text-sm text-zinc-300"
                >
                  <input
                    name="categoryIds"
                    type="checkbox"
                    value={category.id}
                    defaultChecked={project.categoryIds.includes(category.id)}
                  />
                  <span>
                    {category.name}
                    {!category.isActive ? (
                      <span className="ml-2 text-xs text-amber-300">
                        inactive
                      </span>
                    ) : null}
                  </span>
                </label>
              ))}
            </div>
            <FieldError errors={errors} name="categoryIds" />
          </div>
        </aside>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <div className="admin-field">
          <label htmlFor="descriptionMarkdown">
            Description (Markdown)
          </label>
          <textarea
            id="descriptionMarkdown"
            name="descriptionMarkdown"
            value={markdown}
            onChange={(event) => setMarkdown(event.target.value)}
            rows={24}
          />
          <FieldError errors={errors} name="descriptionMarkdown" />
        </div>
        <section
          aria-labelledby="project-preview-title"
          className="min-w-0 border border-zinc-800 bg-zinc-950 p-5"
        >
          <h2
            id="project-preview-title"
            className="mb-5 font-mono text-xs tracking-[0.18em] text-emerald-300"
          >
            MARKDOWN PREVIEW
          </h2>
          <SafeMarkdown>{markdown || "_Preview appears here._"}</SafeMarkdown>
        </section>
      </div>

      <fieldset className="grid gap-6 border border-zinc-800 p-5">
        <legend className="px-2 font-semibold">Links and media</legend>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="admin-field">
            <label htmlFor="repositoryUrl">GitHub URL</label>
            <input
              id="repositoryUrl"
              name="repositoryUrl"
              type="url"
              defaultValue={project.repositoryUrl ?? ""}
              maxLength={2048}
            />
            <FieldError errors={errors} name="repositoryUrl" />
          </div>
          <div className="admin-field">
            <label htmlFor="demoUrl">Live URL</label>
            <input
              id="demoUrl"
              name="demoUrl"
              type="url"
              defaultValue={project.demoUrl ?? ""}
              maxLength={2048}
            />
            <FieldError errors={errors} name="demoUrl" />
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="admin-field">
            <label htmlFor="coverImageUrl">Cover image URL</label>
            <input
              id="coverImageUrl"
              name="coverImageUrl"
              type="url"
              value={coverImageUrl}
              maxLength={2048}
              onChange={(event) => setCoverImageUrl(event.target.value)}
            />
            <p className="admin-field-description">
              Temporary HTTPS URL support until database media uploads land.
            </p>
            <FieldError errors={errors} name="coverImageUrl" />
          </div>
          <div className="aspect-video overflow-hidden border border-zinc-800 bg-zinc-950">
            {coverImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={coverImageUrl}
                alt="Cover preview"
                className="size-full object-cover"
              />
            ) : (
              <div className="grid size-full place-items-center text-sm text-zinc-500">
                Cover preview
              </div>
            )}
          </div>
        </div>
      </fieldset>

      <div className="admin-field">
        <label htmlFor="technologies">Technologies</label>
        <textarea
          id="technologies"
          name="technologies"
          defaultValue={project.technologies.join("\n")}
          rows={5}
        />
        <p className="admin-field-description">
          Enter one technology per line. Duplicates are removed.
        </p>
        <FieldError errors={errors} name="technologies" />
      </div>

      <fieldset className="grid gap-6 border border-zinc-800 p-5">
        <legend className="px-2 font-semibold">Search metadata</legend>
        <div className="admin-field">
          <label htmlFor="seoTitle">SEO title</label>
          <input
            id="seoTitle"
            name="seoTitle"
            defaultValue={project.seoTitle ?? ""}
            maxLength={70}
          />
          <FieldError errors={errors} name="seoTitle" />
        </div>
        <div className="admin-field">
          <label htmlFor="seoDescription">SEO description</label>
          <textarea
            id="seoDescription"
            name="seoDescription"
            defaultValue={project.seoDescription ?? ""}
            maxLength={200}
            rows={3}
          />
          <FieldError errors={errors} name="seoDescription" />
        </div>
      </fieldset>

      <div
        role={state?.status === "error" ? "alert" : "status"}
        className={
          state?.status === "error"
            ? "text-sm text-red-300"
            : "text-sm text-emerald-300"
        }
      >
        {state?.message}
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-zinc-800 pt-6">
        <button
          type="submit"
          disabled={pending}
          className="min-h-11 rounded-md bg-emerald-300 px-5 py-3 text-sm font-semibold text-zinc-950 disabled:cursor-wait disabled:opacity-60"
        >
          {pending
            ? "Savingâ€¦"
            : status === "PUBLISHED"
              ? project.id
                ? "Save live changes"
                : "Create and publish"
              : status === "ARCHIVED"
                ? "Save as archived"
                : project.id
                  ? "Save draft"
                  : "Create draft"}
        </button>
        <p className="text-sm text-zinc-500">
          {status === "PUBLISHED"
            ? "Publishing makes this project publicly accessible."
            : status === "ARCHIVED"
              ? "Archived projects remain private and editable."
              : "Draft projects remain private."}
        </p>
      </div>
    </form>
  );
}
