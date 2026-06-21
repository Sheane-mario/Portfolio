"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { MarkdownEditor } from "@/components/content/markdown-editor";
import { saveJournalEntryAction } from "@/features/math-journal/journal.actions";
import { initialJournalFormState } from "@/features/math-journal/journal-form-state";
import {
  journalSolutionStatuses,
  slugifyJournal,
} from "@/features/math-journal/journal.schemas";
import { solutionStatusLabels } from "@/features/math-journal/journal-metadata";

export type JournalEditorValue = {
  id?: string;
  title: string;
  slug: string;
  excerpt: string | null;
  sourceName: string | null;
  sourceUrl: string | null;
  problemMarkdown: string | null;
  approachMarkdown: string | null;
  challengesMarkdown: string | null;
  solutionMarkdown: string | null;
  solutionStatus: keyof typeof solutionStatusLabels;
  officialAnswerExists: boolean;
  officialAnswerMarkdown: string | null;
  aiAssistanceUsed: boolean;
  aiToolName: string | null;
  aiRoleSummary: string | null;
  aiApproachMarkdown: string | null;
  eleganceAssessmentMarkdown: string | null;
  myPerspectiveMarkdown: string | null;
  comparativeAssessmentMarkdown: string | null;
  reflectionMarkdown: string | null;
  topics: string[];
  status: "DRAFT" | "PUBLISHED";
  seoTitle: string | null;
  seoDescription: string | null;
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

function MathField({
  name,
  label,
  description,
  value,
  savedValue,
  onChange,
  errors,
  pending,
  rows = 12,
}: {
  name: string;
  label: string;
  description: string;
  value: string;
  savedValue: string;
  onChange: (value: string) => void;
  errors: Record<string, string[] | undefined>;
  pending: boolean;
  rows?: number;
}) {
  return (
    <MarkdownEditor
      name={name}
      label={label}
      description={`${description} Inline $…$ and display $$…$$ LaTeX are supported.`}
      value={value}
      savedValue={savedValue}
      onChange={onChange}
      error={errors[name]}
      rows={rows}
      disabled={pending}
      showActions={false}
      enableMath
    />
  );
}

export function JournalForm({ entry }: { entry: JournalEditorValue }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    saveJournalEntryAction,
    initialJournalFormState,
  );
  const errors = state?.errors ?? {};
  const dirty = useRef(false);
  const [title, setTitle] = useState(entry.title);
  const [slug, setSlug] = useState(entry.slug);
  const [slugEdited, setSlugEdited] = useState(Boolean(entry.id));
  const [status, setStatus] = useState(entry.status);
  const [aiAssisted, setAiAssisted] = useState(entry.aiAssistanceUsed);
  const [officialAnswer, setOfficialAnswer] = useState(
    entry.officialAnswerExists,
  );
  const [markdown, setMarkdown] = useState({
    problemMarkdown: entry.problemMarkdown ?? "",
    approachMarkdown: entry.approachMarkdown ?? "",
    challengesMarkdown: entry.challengesMarkdown ?? "",
    solutionMarkdown: entry.solutionMarkdown ?? "",
    officialAnswerMarkdown: entry.officialAnswerMarkdown ?? "",
    aiApproachMarkdown: entry.aiApproachMarkdown ?? "",
    eleganceAssessmentMarkdown: entry.eleganceAssessmentMarkdown ?? "",
    myPerspectiveMarkdown: entry.myPerspectiveMarkdown ?? "",
    comparativeAssessmentMarkdown:
      entry.comparativeAssessmentMarkdown ?? "",
    reflectionMarkdown: entry.reflectionMarkdown ?? "",
  });
  const currentVersion = state?.version ?? entry.version;

  function updateMarkdown(name: keyof typeof markdown) {
    return (value: string) =>
      setMarkdown((current) => ({ ...current, [name]: value }));
  }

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
          entry.status === "PUBLISHED" &&
          status === "DRAFT" &&
          !window.confirm(
            "Unpublish this entry? It will disappear from public journal pages but remain editable.",
          )
        ) {
          event.preventDefault();
        }
      }}
      className="grid gap-10"
    >
      {entry.id ? <input type="hidden" name="id" value={entry.id} /> : null}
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
                if (!slugEdited) setSlug(slugifyJournal(nextTitle));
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
              Public URL: /math-journal/{slug || "entry-slug"}
              {entry.status === "PUBLISHED"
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
              defaultValue={entry.excerpt ?? ""}
              maxLength={500}
              rows={4}
            />
            <p className="admin-field-description">
              Required to publish and displayed on the journal index.
            </p>
            <FieldError errors={errors} name="excerpt" />
          </div>
        </div>

        <aside className="grid content-start gap-5 border border-zinc-800 bg-zinc-900/40 p-5">
          <div className="admin-field">
            <label htmlFor="status">Publishing status</label>
            <select
              id="status"
              name="status"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as "DRAFT" | "PUBLISHED")
              }
            >
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
            </select>
            <p className="admin-field-description">
              Drafts remain private. Publishing is immediate.
            </p>
          </div>
          <div className="admin-field">
            <label htmlFor="solutionStatus">Problem status</label>
            <select
              id="solutionStatus"
              name="solutionStatus"
              defaultValue={entry.solutionStatus}
            >
              {journalSolutionStatuses.map((value) => (
                <option key={value} value={value}>
                  {solutionStatusLabels[value]}
                </option>
              ))}
            </select>
            <FieldError errors={errors} name="solutionStatus" />
          </div>
          <p className="text-sm leading-6 text-zinc-400">
            Public cards additionally summarize these states as solved or
            unsolved.
          </p>
        </aside>
      </section>

      <fieldset className="grid gap-6 border border-zinc-800 p-5">
        <legend className="px-2 font-semibold">Source</legend>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="admin-field">
            <label htmlFor="sourceName">Source</label>
            <input
              id="sourceName"
              name="sourceName"
              defaultValue={entry.sourceName ?? ""}
              maxLength={160}
              placeholder="Book, contest, website, or conversation"
            />
            <FieldError errors={errors} name="sourceName" />
          </div>
          <div className="admin-field">
            <label htmlFor="sourceUrl">Source URL</label>
            <input
              id="sourceUrl"
              name="sourceUrl"
              type="url"
              defaultValue={entry.sourceUrl ?? ""}
              maxLength={2048}
              placeholder="https://…"
            />
            <FieldError errors={errors} name="sourceUrl" />
          </div>
        </div>
      </fieldset>

      <MathField
        name="problemMarkdown"
        label="Problem"
        description="State the mathematical problem."
        value={markdown.problemMarkdown}
        savedValue={entry.problemMarkdown ?? ""}
        onChange={updateMarkdown("problemMarkdown")}
        errors={errors}
        pending={pending}
        rows={16}
      />

      <fieldset className="grid gap-10 border border-zinc-800 p-5">
        <legend className="px-2 font-semibold">Exploration</legend>
        <MathField
          name="approachMarkdown"
          label="My approach"
          description="Describe the route you took."
          value={markdown.approachMarkdown}
          savedValue={entry.approachMarkdown ?? ""}
          onChange={updateMarkdown("approachMarkdown")}
          errors={errors}
          pending={pending}
        />
        <MathField
          name="challengesMarkdown"
          label="Current challenges"
          description="Record obstacles, doubts, or incomplete threads."
          value={markdown.challengesMarkdown}
          savedValue={entry.challengesMarkdown ?? ""}
          onChange={updateMarkdown("challengesMarkdown")}
          errors={errors}
          pending={pending}
        />
      </fieldset>

      <MathField
        name="solutionMarkdown"
        label="My solution or current progress"
        description="Required when the entry is marked solved."
        value={markdown.solutionMarkdown}
        savedValue={entry.solutionMarkdown ?? ""}
        onChange={updateMarkdown("solutionMarkdown")}
        errors={errors}
        pending={pending}
        rows={18}
      />

      <fieldset className="grid gap-6 border border-zinc-800 p-5">
        <legend className="px-2 font-semibold">Official answer</legend>
        <label className="flex items-center gap-3 text-sm font-medium">
          <input
            name="officialAnswerExists"
            type="checkbox"
            checked={officialAnswer}
            onChange={(event) => setOfficialAnswer(event.target.checked)}
          />
          An official or reference answer exists
        </label>
        {officialAnswer ? (
          <MathField
            name="officialAnswerMarkdown"
            label="Official answer notes"
            description="Summarize or compare; do not copy copyrighted solutions wholesale."
            value={markdown.officialAnswerMarkdown}
            savedValue={entry.officialAnswerMarkdown ?? ""}
            onChange={updateMarkdown("officialAnswerMarkdown")}
            errors={errors}
            pending={pending}
          />
        ) : (
          <input type="hidden" name="officialAnswerMarkdown" value="" />
        )}
      </fieldset>

      <fieldset className="grid gap-6 border border-zinc-800 p-5">
        <legend className="px-2 font-semibold">AI assistance</legend>
        <label className="flex items-center gap-3 text-sm font-medium">
          <input
            name="aiAssistanceUsed"
            type="checkbox"
            checked={aiAssisted}
            onChange={(event) => setAiAssisted(event.target.checked)}
          />
          AI assistance was used
        </label>
        {aiAssisted ? (
          <>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="admin-field">
                <label htmlFor="aiToolName">AI tool or model</label>
                <input
                  id="aiToolName"
                  name="aiToolName"
                  defaultValue={entry.aiToolName ?? ""}
                  maxLength={160}
                />
                <FieldError errors={errors} name="aiToolName" />
              </div>
              <div className="admin-field">
                <label htmlFor="aiRoleSummary">Role of AI</label>
                <textarea
                  id="aiRoleSummary"
                  name="aiRoleSummary"
                  defaultValue={entry.aiRoleSummary ?? ""}
                  maxLength={2000}
                  rows={4}
                />
                <p className="admin-field-description">
                  Required to publish an AI-assisted entry.
                </p>
                <FieldError errors={errors} name="aiRoleSummary" />
              </div>
            </div>
            <MathField
              name="aiApproachMarkdown"
              label="AI approach"
              description="Describe the approach suggested or developed with AI."
              value={markdown.aiApproachMarkdown}
              savedValue={entry.aiApproachMarkdown ?? ""}
              onChange={updateMarkdown("aiApproachMarkdown")}
              errors={errors}
              pending={pending}
            />
          </>
        ) : (
          <>
            <input type="hidden" name="aiToolName" value="" />
            <input type="hidden" name="aiRoleSummary" value="" />
            <input type="hidden" name="aiApproachMarkdown" value="" />
          </>
        )}
      </fieldset>

      <fieldset className="grid gap-10 border border-zinc-800 p-5">
        <legend className="px-2 font-semibold">
          Perspective and reflection
        </legend>
        <MathField
          name="eleganceAssessmentMarkdown"
          label="Elegance assessment"
          description="What feels elegant, awkward, or revealing?"
          value={markdown.eleganceAssessmentMarkdown}
          savedValue={entry.eleganceAssessmentMarkdown ?? ""}
          onChange={updateMarkdown("eleganceAssessmentMarkdown")}
          errors={errors}
          pending={pending}
        />
        <MathField
          name="myPerspectiveMarkdown"
          label="My perspective"
          description="Capture your own interpretation or alternative viewpoint."
          value={markdown.myPerspectiveMarkdown}
          savedValue={entry.myPerspectiveMarkdown ?? ""}
          onChange={updateMarkdown("myPerspectiveMarkdown")}
          errors={errors}
          pending={pending}
        />
        <MathField
          name="comparativeAssessmentMarkdown"
          label="Comparative assessment"
          description="Compare approaches or answers where useful."
          value={markdown.comparativeAssessmentMarkdown}
          savedValue={entry.comparativeAssessmentMarkdown ?? ""}
          onChange={updateMarkdown("comparativeAssessmentMarkdown")}
          errors={errors}
          pending={pending}
        />
        <MathField
          name="reflectionMarkdown"
          label="Reflection"
          description="Conclude with what changed in your understanding."
          value={markdown.reflectionMarkdown}
          savedValue={entry.reflectionMarkdown ?? ""}
          onChange={updateMarkdown("reflectionMarkdown")}
          errors={errors}
          pending={pending}
        />
      </fieldset>

      <div className="admin-field">
        <label htmlFor="topics">Topics</label>
        <textarea
          id="topics"
          name="topics"
          defaultValue={entry.topics.join("\n")}
          rows={4}
        />
        <p className="admin-field-description">
          One per line or comma-separated. Duplicates are removed.
        </p>
        <FieldError errors={errors} name="topics" />
      </div>

      <fieldset className="grid gap-6 border border-zinc-800 p-5">
        <legend className="px-2 font-semibold">Search metadata</legend>
        <div className="admin-field">
          <label htmlFor="seoTitle">SEO title</label>
          <input
            id="seoTitle"
            name="seoTitle"
            defaultValue={entry.seoTitle ?? ""}
            maxLength={70}
          />
          <FieldError errors={errors} name="seoTitle" />
        </div>
        <div className="admin-field">
          <label htmlFor="seoDescription">SEO description</label>
          <textarea
            id="seoDescription"
            name="seoDescription"
            defaultValue={entry.seoDescription ?? ""}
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
              ? entry.id
                ? "Save live changes"
                : "Create and publish"
              : entry.id
                ? "Save draft"
                : "Create draft"}
        </button>
        <p className="text-sm text-zinc-500">
          {status === "PUBLISHED"
            ? "This entry will be publicly accessible with the journal disclaimer."
            : "This draft remains private."}
        </p>
      </div>
    </form>
  );
}
