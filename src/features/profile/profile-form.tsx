"use client";

import { useActionState, useEffect, useRef } from "react";

import {
  updateProfileAction,
} from "@/features/profile/profile.actions";
import { initialFormState } from "@/features/profile/form-state";

type ProfileFormProps = {
  profile: {
    fullName: string;
    professionalHeadline: string;
    shortBio: string;
    location: string | null;
    profileImageUrl: string | null;
    mainInterests: string[];
    version: number;
  };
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

export function ProfileForm({ profile }: ProfileFormProps) {
  const [state, formAction, pending] = useActionState(
    updateProfileAction,
    initialFormState,
  );
  const errors = state?.errors ?? {};
  const dirty = useRef(false);

  useEffect(() => {
    if (state?.status === "success") {
      dirty.current = false;
    }
  }, [state?.status]);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty.current) {
        event.preventDefault();
      }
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
      className="grid max-w-3xl gap-6"
    >
      <input type="hidden" name="version" value={profile.version} />

      <div className="admin-field">
        <label htmlFor="fullName">Display name</label>
        <input
          id="fullName"
          name="fullName"
          defaultValue={profile.fullName}
          maxLength={160}
          required
        />
        <FieldError errors={errors} name="fullName" />
      </div>

      <div className="admin-field">
        <label htmlFor="professionalHeadline">Professional headline</label>
        <input
          id="professionalHeadline"
          name="professionalHeadline"
          defaultValue={profile.professionalHeadline}
          maxLength={160}
          required
        />
        <FieldError errors={errors} name="professionalHeadline" />
      </div>

      <div className="admin-field">
        <label htmlFor="shortBio">Short bio</label>
        <textarea
          id="shortBio"
          name="shortBio"
          defaultValue={profile.shortBio}
          maxLength={500}
          rows={5}
          required
        />
        <p className="admin-field-description">
          Used in the homepage introduction. Keep it concise and plain-text.
        </p>
        <FieldError errors={errors} name="shortBio" />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="admin-field">
          <label htmlFor="location">Location</label>
          <input
            id="location"
            name="location"
            defaultValue={profile.location ?? ""}
            maxLength={160}
          />
          <FieldError errors={errors} name="location" />
        </div>

        <div className="admin-field">
          <label htmlFor="profileImageUrl">Profile image URL</label>
          <input
            id="profileImageUrl"
            name="profileImageUrl"
            type="url"
            inputMode="url"
            defaultValue={profile.profileImageUrl ?? ""}
            maxLength={2048}
            placeholder="https://example.com/profile.jpg"
          />
          <p className="admin-field-description">
            Temporary HTTPS URL support until database-backed uploads land.
          </p>
          <FieldError errors={errors} name="profileImageUrl" />
        </div>
      </div>

      <div className="admin-field">
        <label htmlFor="mainInterests">Main interests</label>
        <textarea
          id="mainInterests"
          name="mainInterests"
          defaultValue={profile.mainInterests.join("\n")}
          rows={6}
        />
        <p className="admin-field-description">
          Enter one interest per line. Duplicates are removed.
        </p>
        <FieldError errors={errors} name="mainInterests" />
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
        {pending ? "Savingâ€¦" : "Save live changes"}
      </button>
    </form>
  );
}
