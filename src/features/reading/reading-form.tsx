"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { MarkdownEditor } from "@/components/content/markdown-editor";
import { ImageUploader } from "@/features/media/image-uploader";
import { saveReadingAction } from "@/features/reading/reading.actions";
import { initialReadingFormState } from "@/features/reading/reading-form-state";

export type ReadingEditorValue = {
  id?: string;
  title: string;
  author: string;
  currentSection: string | null;
  descriptionMarkdown: string | null;
  learningContext: string | null;
  referenceUrl: string | null;
  coverImageUrl: string | null;
  coverImageAltText: string;
  isActive: boolean;
  displayOrder: number;
  version: number;
};

function FieldErrors({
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

export function ReadingForm({ book }: { book: ReadingEditorValue }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    saveReadingAction,
    initialReadingFormState,
  );
  const errors = state?.errors ?? {};
  const version = state?.version ?? book.version;
  const [description, setDescription] = useState(
    book.descriptionMarkdown ?? "",
  );
  const [learningContext, setLearningContext] = useState(
    book.learningContext ?? "",
  );
  const [coverImageUrl, setCoverImageUrl] = useState(
    book.coverImageUrl ?? "",
  );

  useEffect(() => {
    if (state?.status === "success") router.refresh();
  }, [router, state?.status]);

  return (
    <form action={formAction} className="grid gap-7">
      {book.id ? <input type="hidden" name="id" value={book.id} /> : null}
      <input type="hidden" name="version" value={version} />

      <div className="grid gap-5 md:grid-cols-2">
        <div className="admin-field">
          <label htmlFor={`reading-title-${book.id ?? "new"}`}>Title</label>
          <input
            id={`reading-title-${book.id ?? "new"}`}
            name="title"
            defaultValue={book.title}
            maxLength={160}
            required
          />
          <FieldErrors errors={errors} name="title" />
        </div>
        <div className="admin-field">
          <label htmlFor={`reading-author-${book.id ?? "new"}`}>Author</label>
          <input
            id={`reading-author-${book.id ?? "new"}`}
            name="author"
            defaultValue={book.author}
            maxLength={160}
            required
          />
          <FieldErrors errors={errors} name="author" />
        </div>
      </div>

      <div className="admin-field">
        <label htmlFor={`reading-section-${book.id ?? "new"}`}>
          Current chapter or section
        </label>
        <input
          id={`reading-section-${book.id ?? "new"}`}
          name="currentSection"
          defaultValue={book.currentSection ?? ""}
          maxLength={500}
          placeholder="Chapter 4 · Encoding and Evolution"
        />
        <FieldErrors errors={errors} name="currentSection" />
      </div>

      <MarkdownEditor
        name="descriptionMarkdown"
        label="Book description"
        description="Markdown overview of the book or learning resource."
        value={description}
        savedValue={book.descriptionMarkdown ?? ""}
        onChange={setDescription}
        error={errors.descriptionMarkdown}
        rows={10}
        disabled={pending}
        showActions={false}
      />

      <MarkdownEditor
        name="learningContext"
        label="Current work based on this book"
        description="Markdown description of what you are learning, testing, or building from it."
        value={learningContext}
        savedValue={book.learningContext ?? ""}
        onChange={setLearningContext}
        error={errors.learningContext}
        rows={10}
        disabled={pending}
        saveLabel={book.id ? "Save live changes" : "Add reading entry"}
      />

      <div className="grid gap-5 md:grid-cols-2">
        <div className="admin-field">
          <label htmlFor={`reading-reference-${book.id ?? "new"}`}>
            Reference URL
          </label>
          <input
            id={`reading-reference-${book.id ?? "new"}`}
            name="referenceUrl"
            type="url"
            defaultValue={book.referenceUrl ?? ""}
            maxLength={2048}
            placeholder="https://…"
          />
          <FieldErrors errors={errors} name="referenceUrl" />
        </div>
        <div className="admin-field">
          <label htmlFor={`reading-cover-${book.id ?? "new"}`}>
            Cover image URL
          </label>
          <input
            id={`reading-cover-${book.id ?? "new"}`}
            name="coverImageUrl"
            type="url"
            value={coverImageUrl}
            onChange={(event) => setCoverImageUrl(event.target.value)}
            maxLength={2048}
            placeholder="https://…"
          />
          <p className="admin-field-description">
            Optional manual HTTPS fallback. Uploaded covers are attached below.
          </p>
          <FieldErrors errors={errors} name="coverImageUrl" />
        </div>
      </div>

      {coverImageUrl ? (
        <div className="max-w-36">
          <p className="mb-2 text-sm font-semibold text-zinc-300">
            Cover preview
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={coverImageUrl}
            alt=""
            className="aspect-[3/4] w-full border border-zinc-700 object-cover"
          />
        </div>
      ) : null}

      <ImageUploader
        target="BOOK"
        recordId={book.id}
        currentUrl={coverImageUrl}
        previewAlt="Book cover preview"
        altText={book.coverImageAltText}
        aspectClassName="aspect-[3/4]"
        onUploaded={(url) => setCoverImageUrl(url)}
      />

      <div className="grid gap-5 sm:grid-cols-[10rem_1fr] sm:items-end">
        <div className="admin-field">
          <label htmlFor={`reading-order-${book.id ?? "new"}`}>
            Display order
          </label>
          <input
            id={`reading-order-${book.id ?? "new"}`}
            name="displayOrder"
            type="number"
            min={0}
            defaultValue={book.displayOrder}
          />
          <FieldErrors errors={errors} name="displayOrder" />
        </div>
        <label className="flex items-center gap-2 pb-2 text-sm">
          <input
            name="isActive"
            type="checkbox"
            defaultChecked={book.isActive}
          />
          Active publicly
        </label>
      </div>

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
    </form>
  );
}
