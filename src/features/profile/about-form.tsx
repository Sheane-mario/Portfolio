"use client";

import { useActionState, useEffect, useRef, useState } from "react";

import { MarkdownEditor } from "@/components/content/markdown-editor";
import { initialFormState } from "@/features/profile/form-state";
import { updateAboutAction } from "@/features/profile/profile.actions";

type AboutFormProps = {
  profile: {
    passionRole: string | null;
    aboutIntroMarkdown: string;
    hobbies: string[];
    version: number;
  };
};

export function AboutForm({ profile }: AboutFormProps) {
  const [state, formAction, pending] = useActionState(
    updateAboutAction,
    initialFormState,
  );
  const errors = state?.errors ?? {};
  const [markdown, setMarkdown] = useState(profile.aboutIntroMarkdown);
  const dirty = useRef(false);

  useEffect(() => {
    if (state?.status === "success") dirty.current = false;
  }, [state?.status]);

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
      className="grid gap-6"
    >
      <input type="hidden" name="version" value={profile.version} />

      <div className="admin-field max-w-3xl">
        <label htmlFor="passionRole">Passion role</label>
        <input
          id="passionRole"
          name="passionRole"
          defaultValue={profile.passionRole ?? ""}
          maxLength={160}
          placeholder="Research-minded software and data practitioner"
        />
        {errors.passionRole?.map((error) => (
          <p key={error} className="admin-field-error">
            {error}
          </p>
        ))}
      </div>

      <MarkdownEditor
        name="aboutIntroMarkdown"
        label="Long biography (Markdown)"
        value={markdown}
        savedValue={profile.aboutIntroMarkdown}
        onChange={setMarkdown}
        rows={20}
        required
        disabled={pending}
        saveLabel="Save live biography"
        error={errors.aboutIntroMarkdown}
      />

      <div className="admin-field max-w-3xl">
        <label htmlFor="hobbies">Hobbies</label>
        <textarea
          id="hobbies"
          name="hobbies"
          defaultValue={profile.hobbies.join("\n")}
          rows={6}
        />
        <p className="admin-field-description">Enter one hobby per line.</p>
        {errors.hobbies?.map((error) => (
          <p key={error} className="admin-field-error">
            {error}
          </p>
        ))}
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
