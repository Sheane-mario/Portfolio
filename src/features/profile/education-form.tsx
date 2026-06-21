"use client";

import { useActionState } from "react";

import {
  saveEducationAction,
} from "@/features/profile/profile.actions";
import { initialFormState } from "@/features/profile/form-state";

export type EducationRecord = {
  id?: string;
  institution: string;
  qualification: string;
  fieldOfStudy: string | null;
  location: string | null;
  startDate: string | null;
  endDate: string | null;
  isCurrent: boolean;
  descriptionMarkdown: string | null;
  institutionUrl: string | null;
  isActive: boolean;
  displayOrder: number;
  version: number;
};

export function EducationForm({
  education,
}: {
  education: EducationRecord;
}) {
  const [state, formAction, pending] = useActionState(
    saveEducationAction,
    initialFormState,
  );
  const errors = state?.errors ?? {};

  return (
    <form action={formAction} className="grid gap-5">
      {education.id ? (
        <input type="hidden" name="id" value={education.id} />
      ) : null}
      <input type="hidden" name="version" value={education.version} />

      <div className="grid gap-5 md:grid-cols-2">
        <div className="admin-field">
          <label htmlFor={`institution-${education.id ?? "new"}`}>
            Institution
          </label>
          <input
            id={`institution-${education.id ?? "new"}`}
            name="institution"
            defaultValue={education.institution}
            maxLength={160}
            required
          />
          {errors.institution?.map((error) => (
            <p key={error} className="admin-field-error">{error}</p>
          ))}
        </div>

        <div className="admin-field">
          <label htmlFor={`qualification-${education.id ?? "new"}`}>
            Qualification
          </label>
          <input
            id={`qualification-${education.id ?? "new"}`}
            name="qualification"
            defaultValue={education.qualification}
            maxLength={160}
            required
          />
          {errors.qualification?.map((error) => (
            <p key={error} className="admin-field-error">{error}</p>
          ))}
        </div>

        <div className="admin-field">
          <label htmlFor={`field-${education.id ?? "new"}`}>
            Field of study
          </label>
          <input
            id={`field-${education.id ?? "new"}`}
            name="fieldOfStudy"
            defaultValue={education.fieldOfStudy ?? ""}
            maxLength={160}
          />
        </div>

        <div className="admin-field">
          <label htmlFor={`education-location-${education.id ?? "new"}`}>
            Location
          </label>
          <input
            id={`education-location-${education.id ?? "new"}`}
            name="location"
            defaultValue={education.location ?? ""}
            maxLength={160}
          />
        </div>

        <div className="admin-field">
          <label htmlFor={`start-${education.id ?? "new"}`}>Start date</label>
          <input
            id={`start-${education.id ?? "new"}`}
            name="startDate"
            type="date"
            defaultValue={education.startDate ?? ""}
          />
        </div>

        <div className="admin-field">
          <label htmlFor={`end-${education.id ?? "new"}`}>End date</label>
          <input
            id={`end-${education.id ?? "new"}`}
            name="endDate"
            type="date"
            defaultValue={education.endDate ?? ""}
          />
          {errors.endDate?.map((error) => (
            <p key={error} className="admin-field-error">{error}</p>
          ))}
        </div>

        <div className="admin-field">
          <label htmlFor={`institution-url-${education.id ?? "new"}`}>
            Institution URL
          </label>
          <input
            id={`institution-url-${education.id ?? "new"}`}
            name="institutionUrl"
            type="url"
            defaultValue={education.institutionUrl ?? ""}
            maxLength={2048}
          />
          {errors.institutionUrl?.map((error) => (
            <p key={error} className="admin-field-error">{error}</p>
          ))}
        </div>

        <div className="admin-field">
          <label htmlFor={`order-${education.id ?? "new"}`}>
            Display order
          </label>
          <input
            id={`order-${education.id ?? "new"}`}
            name="displayOrder"
            type="number"
            min={0}
            defaultValue={education.displayOrder}
          />
        </div>
      </div>

      <div className="admin-field">
        <label htmlFor={`description-${education.id ?? "new"}`}>
          Description (Markdown)
        </label>
        <textarea
          id={`description-${education.id ?? "new"}`}
          name="descriptionMarkdown"
          defaultValue={education.descriptionMarkdown ?? ""}
          rows={6}
        />
      </div>

      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2 text-sm">
          <input
            name="isCurrent"
            type="checkbox"
            defaultChecked={education.isCurrent}
          />
          Current education
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            name="isActive"
            type="checkbox"
            defaultChecked={education.isActive}
          />
          Visible publicly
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

      <button
        type="submit"
        disabled={pending}
        className="min-h-10 w-fit rounded-md bg-emerald-300 px-4 py-2 text-sm font-semibold text-zinc-950 disabled:opacity-60"
      >
        {pending
          ? "Savingâ€¦"
          : education.id
            ? "Save education"
            : "Add education"}
      </button>
    </form>
  );
}
