"use client";

import { useId } from "react";

import { MarkdownRenderer } from "@/components/content/markdown-renderer";
import { cn } from "@/lib/utils";

export type MarkdownEditorProps = {
  name: string;
  value: string;
  savedValue: string;
  onChange: (value: string) => void;
  label?: string;
  description?: string;
  error?: string[];
  rows?: number;
  required?: boolean;
  disabled?: boolean;
  saveLabel?: string;
  cancelLabel?: string;
  emptyPreview?: string;
  className?: string;
  showActions?: boolean;
  enableMath?: boolean;
};

export function MarkdownEditor({
  name,
  value,
  savedValue,
  onChange,
  label = "Markdown",
  description,
  error,
  rows = 20,
  required,
  disabled,
  saveLabel = "Save",
  cancelLabel = "Cancel edits",
  emptyPreview = "_Preview appears here._",
  className,
  showActions = true,
  enableMath = false,
}: MarkdownEditorProps) {
  const generatedId = useId();
  const inputId = `${generatedId}-${name}`;
  const errorId = error?.length ? `${inputId}-error` : undefined;
  const isDirty = value !== savedValue;

  return (
    <section className={cn("grid gap-5", className)}>
      <div className="grid gap-5 xl:grid-cols-2">
        <div className="admin-field">
          <label htmlFor={inputId}>{label}</label>
          {description ? (
            <p className="admin-field-description">{description}</p>
          ) : null}
          <textarea
            id={inputId}
            name={name}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            rows={rows}
            required={required}
            disabled={disabled}
            aria-invalid={Boolean(error?.length)}
            aria-describedby={errorId}
          />
          {error?.length ? (
            <div id={errorId}>
              {error.map((message) => (
                <p key={message} className="admin-field-error">
                  {message}
                </p>
              ))}
            </div>
          ) : null}
        </div>

        <section
          aria-labelledby={`${inputId}-preview-title`}
          className="min-w-0 border border-zinc-800 bg-zinc-950 p-5"
        >
          <h2
            id={`${inputId}-preview-title`}
            className="mb-5 font-mono text-xs tracking-[0.18em] text-emerald-300"
          >
            PREVIEW
          </h2>
          <MarkdownRenderer
            content={value || emptyPreview}
            enableMath={enableMath}
          />
        </section>
      </div>

      {showActions ? <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={disabled}
          className="min-h-10 rounded-md bg-emerald-300 px-4 py-2 text-sm font-semibold text-zinc-950 disabled:cursor-wait disabled:opacity-60"
        >
          {disabled ? "Savingâ€¦" : saveLabel}
        </button>
        <button
          type="button"
          disabled={disabled || !isDirty}
          onClick={() => onChange(savedValue)}
          className="min-h-10 rounded-md border border-zinc-700 px-4 py-2 text-sm font-semibold text-zinc-200 disabled:cursor-not-allowed disabled:opacity-45"
        >
          {cancelLabel}
        </button>
        <span className="text-sm text-zinc-500" aria-live="polite">
          {isDirty ? "Unsaved Markdown changes" : "Markdown matches saved content"}
        </span>
      </div> : null}
    </section>
  );
}
