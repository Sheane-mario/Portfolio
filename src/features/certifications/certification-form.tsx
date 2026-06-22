"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { MarkdownEditor } from "@/components/content/markdown-editor";
import { ImageUploader } from "@/features/media/image-uploader";
import { saveCertificationAction } from "@/features/certifications/certification.actions";
import { initialCertificationFormState } from "@/features/certifications/certification-form-state";

export type CertificationEditorValue = {
  id?: string;
  title: string;
  issuer: string;
  issueDate: Date | null;
  credentialId: string | null;
  credentialUrl: string | null;
  certificateImageUrl: string | null;
  imageAltText: string | null;
  descriptionMarkdown: string | null;
  displayOrder: number;
  status: "DRAFT" | "PUBLISHED";
  version: number;
};

function dateInputValue(date: Date | null) {
  return date ? date.toISOString().slice(0, 10) : "";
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

export function CertificationForm({
  certification,
}: {
  certification: CertificationEditorValue;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    saveCertificationAction,
    initialCertificationFormState,
  );
  const errors = state?.errors ?? {};
  const dirty = useRef(false);
  const [status, setStatus] = useState(certification.status);
  const [markdown, setMarkdown] = useState(
    certification.descriptionMarkdown ?? "",
  );
  const [certificateImageUrl, setCertificateImageUrl] = useState(
    certification.certificateImageUrl ?? "",
  );
  const [imageAltText, setImageAltText] = useState(
    certification.imageAltText ?? "",
  );
  const currentVersion = state?.version ?? certification.version;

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
          certification.status === "PUBLISHED" &&
          status === "DRAFT" &&
          !window.confirm(
            "Hide this certification? It will disappear from the public page but remain editable.",
          )
        ) {
          event.preventDefault();
        }
      }}
      className="grid gap-9"
    >
      {certification.id ? (
        <input type="hidden" name="id" value={certification.id} />
      ) : null}
      <input type="hidden" name="version" value={currentVersion} />

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="grid gap-6">
          <div className="admin-field">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              name="title"
              defaultValue={certification.title}
              maxLength={160}
              required
            />
            <FieldError errors={errors} name="title" />
          </div>
          <div className="admin-field">
            <label htmlFor="issuer">Issuer</label>
            <input
              id="issuer"
              name="issuer"
              defaultValue={certification.issuer}
              maxLength={160}
              required
            />
            <FieldError errors={errors} name="issuer" />
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="admin-field">
              <label htmlFor="issueDate">Issued date</label>
              <input
                id="issueDate"
                name="issueDate"
                type="date"
                defaultValue={dateInputValue(certification.issueDate)}
              />
              <p className="admin-field-description">
                Required before publication.
              </p>
              <FieldError errors={errors} name="issueDate" />
            </div>
            <div className="admin-field">
              <label htmlFor="displayOrder">Display order</label>
              <input
                id="displayOrder"
                name="displayOrder"
                type="number"
                min={0}
                defaultValue={certification.displayOrder}
              />
              <FieldError errors={errors} name="displayOrder" />
            </div>
          </div>
        </div>

        <aside className="grid content-start gap-5 border border-zinc-800 bg-zinc-900/40 p-5">
          <div className="admin-field">
            <label htmlFor="status">Visibility</label>
            <select
              id="status"
              name="status"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as "DRAFT" | "PUBLISHED")
              }
            >
              <option value="DRAFT">Hidden / draft</option>
              <option value="PUBLISHED">Visible / published</option>
            </select>
            <p className="admin-field-description">
              Only published certifications are public.
            </p>
          </div>
          <p className="text-sm leading-6 text-zinc-400">
            Published changes update the public certification grid
            immediately.
          </p>
        </aside>
      </section>

      <fieldset className="grid gap-6 border border-zinc-800 p-5">
        <legend className="px-2 font-semibold">Credential</legend>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="admin-field">
            <label htmlFor="credentialId">Credential ID</label>
            <input
              id="credentialId"
              name="credentialId"
              defaultValue={certification.credentialId ?? ""}
              maxLength={255}
            />
            <FieldError errors={errors} name="credentialId" />
          </div>
          <div className="admin-field">
            <label htmlFor="credentialUrl">Credential URL</label>
            <input
              id="credentialUrl"
              name="credentialUrl"
              type="url"
              defaultValue={certification.credentialUrl ?? ""}
              maxLength={2048}
              placeholder="https://…"
            />
            <FieldError errors={errors} name="credentialUrl" />
          </div>
        </div>
      </fieldset>

      <fieldset className="grid gap-6 border border-zinc-800 p-5">
        <legend className="px-2 font-semibold">Certificate image</legend>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="grid gap-6">
            <div className="admin-field">
              <label htmlFor="certificateImageUrl">
                Certificate image URL
              </label>
              <input
                id="certificateImageUrl"
                name="certificateImageUrl"
                type="url"
                value={certificateImageUrl}
                maxLength={2048}
                placeholder="https://…"
                onChange={(event) =>
                  setCertificateImageUrl(event.target.value)
                }
              />
              <p className="admin-field-description">
                Optional manual HTTPS fallback. An image and alt text are
                required before publication.
              </p>
              <FieldError errors={errors} name="certificateImageUrl" />
            </div>
            <div className="admin-field">
              <label htmlFor="imageAltText">Image alternative text</label>
              <textarea
                id="imageAltText"
                name="imageAltText"
                value={imageAltText}
                maxLength={500}
                rows={3}
                onChange={(event) => setImageAltText(event.target.value)}
              />
              <p className="admin-field-description">
                Describe the certificate and issuer. Required before
                publication.
              </p>
              <FieldError errors={errors} name="imageAltText" />
            </div>
          </div>
          <div className="aspect-[4/3] overflow-hidden border border-zinc-800 bg-zinc-950">
            {certificateImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={certificateImageUrl}
                alt={imageAltText || "Certificate preview"}
                className="size-full object-contain"
              />
            ) : (
              <div className="grid size-full place-items-center text-sm text-zinc-500">
                Certificate preview
              </div>
            )}
          </div>
        </div>
        <ImageUploader
          target="CERTIFICATION"
          recordId={certification.id}
          currentUrl={certificateImageUrl}
          previewAlt="Certificate preview"
          altText={imageAltText}
          onAltTextChange={setImageAltText}
          aspectClassName="aspect-[4/3]"
          objectFitClassName="object-contain"
          onUploaded={(url, altText) => {
            setCertificateImageUrl(url);
            setImageAltText(altText);
          }}
        />
      </fieldset>

      <MarkdownEditor
        name="descriptionMarkdown"
        label="Description (Markdown)"
        description="Explain the credential, what it covered, or why it matters. Required before publication."
        value={markdown}
        savedValue={certification.descriptionMarkdown ?? ""}
        onChange={setMarkdown}
        error={errors.descriptionMarkdown}
        rows={16}
        disabled={pending}
        showActions={false}
      />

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
              ? certification.id
                ? "Save live changes"
                : "Create and publish"
              : certification.id
                ? "Save hidden draft"
                : "Create hidden draft"}
        </button>
        <p className="text-sm text-zinc-500">
          {status === "PUBLISHED"
            ? "This certification will be visible publicly."
            : "This certification remains private."}
        </p>
      </div>
    </form>
  );
}
