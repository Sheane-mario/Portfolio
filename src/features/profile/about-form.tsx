"use client";

import { useActionState, useEffect, useRef, useState } from "react";

import { SafeMarkdown } from "@/components/content/safe-markdown";
import {
  updateAboutAction,
} from "@/features/profile/profile.actions";
import { initialFormState } from "@/features/profile/form-state";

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
    if (state?.status === "success") {
      dirty.current = false;
    }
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

      <div className="grid gap-5 xl:grid-cols-2">
        <div className="admin-field">
          <label htmlFor="aboutIntroMarkdown">Long biography (Markdown)</label>
          <textarea
            id="aboutIntroMarkdown"
            name="aboutIntroMarkdown"
            value={markdown}
            onChange={(event) => setMarkdown(event.target.value)}
            rows={20}
            required
          />
          {errors.aboutIntroMarkdown?.map((error) => (
            <p key={error} className="admin-field-error">
              {error}
            </p>
          ))}
        </div>

        <section
          aria-labelledby="about-preview-title"
          className="min-w-0 border border-zinc-800 bg-zinc-950 p-5"
        >
          <h2
            id="about-preview-title"
            className="mb-5 font-mono text-xs tracking-[0.18em] text-emerald-300"
          >
            PREVIEW
          </h2>
          <SafeMarkdown>{markdown || "_Preview appears here._"}</SafeMarkdown>
        </section>
      </div>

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

      <button
        type="submit"
        disabled={pending}
        className="min-h-11 w-fit rounded-md bg-emerald-300 px-5 py-3 text-sm font-semibold text-zinc-950 disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Savingâ€¦" : "Save live biography"}
      </button>
    </form>
  );
}
