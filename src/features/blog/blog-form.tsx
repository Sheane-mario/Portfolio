"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { MarkdownEditor } from "@/components/content/markdown-editor";
import { ImageUploader } from "@/features/media/image-uploader";
import { saveBlogPostAction } from "@/features/blog/blog.actions";
import { initialBlogFormState } from "@/features/blog/blog-form-state";
import { slugifyBlog } from "@/features/blog/blog.schemas";

export type BlogEditorValue = {
  id?: string;
  title: string;
  slug: string;
  excerpt: string | null;
  bodyMarkdown: string | null;
  coverImageUrl: string | null;
  coverImageAltText: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  publishedAt: Date | null;
  seoTitle: string | null;
  seoDescription: string | null;
  version: number;
};

function datetimeLocalValue(value: Date | null) {
  if (!value) return "";
  const local = new Date(value.getTime() - value.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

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

export function BlogForm({ post }: { post: BlogEditorValue }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    saveBlogPostAction,
    initialBlogFormState,
  );
  const errors = state?.errors ?? {};
  const dirty = useRef(false);
  const [title, setTitle] = useState(post.title);
  const [slug, setSlug] = useState(post.slug);
  const [slugEdited, setSlugEdited] = useState(Boolean(post.id));
  const [status, setStatus] = useState(post.status);
  const [markdown, setMarkdown] = useState(post.bodyMarkdown ?? "");
  const [coverImageUrl, setCoverImageUrl] = useState(
    post.coverImageUrl ?? "",
  );
  const currentVersion = state?.version ?? post.version;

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
          post.status === "PUBLISHED" &&
          status !== "PUBLISHED" &&
          !window.confirm(
            status === "ARCHIVED"
              ? "Archive this post? It will disappear from public pages but remain editable."
              : "Return this post to draft? It will disappear from public pages.",
          )
        ) {
          event.preventDefault();
        }
      }}
      className="grid gap-9"
    >
      {post.id ? <input type="hidden" name="id" value={post.id} /> : null}
      <input type="hidden" name="version" value={currentVersion} />

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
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
                if (!slugEdited) setSlug(slugifyBlog(nextTitle));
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
              Public URL: /blog/{slug || "article-slug"}
              {post.status === "PUBLISHED"
                ? " — changing a published slug can break existing links."
                : ""}
            </p>
            <FieldError errors={errors} name="slug" />
          </div>
          <div className="admin-field">
            <label htmlFor="excerpt">Excerpt</label>
            <textarea
              id="excerpt"
              name="excerpt"
              defaultValue={post.excerpt ?? ""}
              maxLength={500}
              rows={4}
            />
            <p className="admin-field-description">
              Required before publication and displayed on blog cards.
            </p>
            <FieldError errors={errors} name="excerpt" />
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
                setStatus(event.target.value as BlogEditorValue["status"])
              }
            >
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
              <option value="ARCHIVED">Archived</option>
            </select>
            <p className="admin-field-description">
              Only published posts are visible publicly.
            </p>
          </div>
          <div className="admin-field">
            <label htmlFor="publishedAt">Published at</label>
            <input
              id="publishedAt"
              name="publishedAt"
              type="datetime-local"
              defaultValue={datetimeLocalValue(post.publishedAt)}
            />
            <p className="admin-field-description">
              Leave blank to use the first publication time automatically.
            </p>
            <FieldError errors={errors} name="publishedAt" />
          </div>
        </aside>
      </section>

      <MarkdownEditor
        name="bodyMarkdown"
        label="Article body (Markdown)"
        description="Required before publication. Headings, lists, links, blockquotes, tables, code blocks, and inline code are supported."
        value={markdown}
        savedValue={post.bodyMarkdown ?? ""}
        onChange={setMarkdown}
        error={errors.bodyMarkdown}
        rows={28}
        disabled={pending}
        showActions={false}
      />

      <fieldset className="grid gap-6 border border-zinc-800 p-5">
        <legend className="px-2 font-semibold">Cover image</legend>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="admin-field">
            <label htmlFor="coverImageUrl">Cover image URL</label>
            <input
              id="coverImageUrl"
              name="coverImageUrl"
              type="url"
              value={coverImageUrl}
              maxLength={2048}
              placeholder="https://…"
              onChange={(event) => setCoverImageUrl(event.target.value)}
            />
            <p className="admin-field-description">
              Optional manual HTTPS fallback. Uploaded covers are preferred.
            </p>
            <FieldError errors={errors} name="coverImageUrl" />
          </div>
          <div className="aspect-video overflow-hidden border border-zinc-800 bg-zinc-950">
            {coverImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={coverImageUrl}
                alt="Blog cover preview"
                className="size-full object-cover"
              />
            ) : (
              <div className="grid size-full place-items-center text-sm text-zinc-500">
                Cover preview
              </div>
            )}
          </div>
        </div>
        <ImageUploader
          target="BLOG"
          recordId={post.id}
          currentUrl={coverImageUrl}
          previewAlt="Blog cover preview"
          altText={post.coverImageAltText}
          onUploaded={(url) => setCoverImageUrl(url)}
        />
      </fieldset>

      <fieldset className="grid gap-6 border border-zinc-800 p-5">
        <legend className="px-2 font-semibold">Search metadata</legend>
        <div className="admin-field">
          <label htmlFor="seoTitle">SEO title</label>
          <input
            id="seoTitle"
            name="seoTitle"
            defaultValue={post.seoTitle ?? ""}
            maxLength={70}
          />
          <FieldError errors={errors} name="seoTitle" />
        </div>
        <div className="admin-field">
          <label htmlFor="seoDescription">SEO description</label>
          <textarea
            id="seoDescription"
            name="seoDescription"
            defaultValue={post.seoDescription ?? ""}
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

      <div className="flex flex-wrap items-center gap-4 border-t border-zinc-800 pt-6">
        <button
          type="submit"
          disabled={pending}
          className="min-h-11 rounded-md bg-emerald-300 px-5 py-3 text-sm font-semibold text-zinc-950 disabled:cursor-wait disabled:opacity-60"
        >
          {pending
            ? "Saving…"
            : status === "PUBLISHED"
              ? post.id
                ? "Save live changes"
                : "Create and publish"
              : status === "ARCHIVED"
                ? "Save as archived"
                : post.id
                  ? "Save draft"
                  : "Create draft"}
        </button>
        <p className="text-sm text-zinc-500">
          {status === "PUBLISHED"
            ? "This article will be publicly accessible."
            : status === "ARCHIVED"
              ? "Archived posts remain private and editable."
              : "Draft posts remain private."}
        </p>
      </div>
    </form>
  );
}
