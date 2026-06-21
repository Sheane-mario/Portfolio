"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { saveSocialLinkAction } from "@/features/links/link.actions";
import { initialLinkFormState } from "@/features/links/link-form-state";
import {
  socialGroupLabels,
  socialGroups,
  socialProviderMetadata,
  socialProviders,
  type SocialGroupValue,
  type SocialProviderValue,
} from "@/features/links/link-metadata";

export type SocialLinkEditorValue = {
  id?: string;
  provider: SocialProviderValue;
  group: SocialGroupValue;
  label: string;
  handle: string | null;
  url: string;
  isActive: boolean;
  isFeatured: boolean;
  displayOrder: number;
  version: number;
};

export function SocialLinkForm({
  link,
}: {
  link: SocialLinkEditorValue;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    saveSocialLinkAction,
    initialLinkFormState,
  );
  const errors = state?.errors ?? {};
  const [provider, setProvider] = useState(link.provider);
  const [group, setGroup] = useState(link.group);
  const [label, setLabel] = useState(link.label);
  const version = state?.version ?? link.version;

  useEffect(() => {
    if (state?.status === "success") router.refresh();
  }, [router, state?.status]);

  return (
    <form action={formAction} className="grid gap-5">
      {link.id ? <input type="hidden" name="id" value={link.id} /> : null}
      <input type="hidden" name="version" value={version} />

      <div className="grid gap-5 md:grid-cols-2">
        <div className="admin-field">
          <label htmlFor={`social-provider-${link.id ?? "new"}`}>
            Platform
          </label>
          <select
            id={`social-provider-${link.id ?? "new"}`}
            name="provider"
            value={provider}
            onChange={(event) => {
              const next = event.target.value as SocialProviderValue;
              setProvider(next);
              if (!link.id) {
                setLabel(socialProviderMetadata[next].label);
                setGroup(socialProviderMetadata[next].group);
              }
            }}
          >
            {socialProviders.map((value) => (
              <option key={value} value={value}>
                {socialProviderMetadata[value].label}
              </option>
            ))}
          </select>
        </div>

        <div className="admin-field">
          <label htmlFor={`social-group-${link.id ?? "new"}`}>Group</label>
          <select
            id={`social-group-${link.id ?? "new"}`}
            name="group"
            value={group}
            onChange={(event) =>
              setGroup(event.target.value as SocialGroupValue)
            }
          >
            {socialGroups.map((value) => (
              <option key={value} value={value}>
                {socialGroupLabels[value]}
              </option>
            ))}
          </select>
        </div>

        <div className="admin-field">
          <label htmlFor={`social-label-${link.id ?? "new"}`}>Label</label>
          <input
            id={`social-label-${link.id ?? "new"}`}
            name="label"
            value={label}
            maxLength={120}
            required
            onChange={(event) => setLabel(event.target.value)}
          />
          {errors.label?.map((error) => (
            <p key={error} className="admin-field-error">{error}</p>
          ))}
        </div>

        <div className="admin-field">
          <label htmlFor={`social-handle-${link.id ?? "new"}`}>
            Username or handle
          </label>
          <input
            id={`social-handle-${link.id ?? "new"}`}
            name="handle"
            defaultValue={link.handle ?? ""}
            maxLength={120}
          />
        </div>
      </div>

      <div className="admin-field">
        <label htmlFor={`social-url-${link.id ?? "new"}`}>Destination</label>
        <input
          id={`social-url-${link.id ?? "new"}`}
          name="url"
          defaultValue={link.url}
          maxLength={2048}
          required
          placeholder={provider === "EMAIL" ? "mailto:name@example.com" : "https://â€¦"}
        />
        <p className="admin-field-description">
          Email uses mailto:. Messaging providers may use their approved deep-link scheme.
        </p>
        {errors.url?.map((error) => (
          <p key={error} className="admin-field-error">{error}</p>
        ))}
      </div>

      <div className="grid gap-5 sm:grid-cols-[10rem_1fr] sm:items-end">
        <div className="admin-field">
          <label htmlFor={`social-order-${link.id ?? "new"}`}>
            Display order
          </label>
          <input
            id={`social-order-${link.id ?? "new"}`}
            name="displayOrder"
            type="number"
            min={0}
            defaultValue={link.displayOrder}
          />
        </div>
        <div className="flex flex-wrap gap-6 pb-2">
          <label className="flex items-center gap-2 text-sm">
            <input name="isActive" type="checkbox" defaultChecked={link.isActive} />
            Active publicly
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              name="isFeatured"
              type="checkbox"
              defaultChecked={link.isFeatured}
            />
            Featured
          </label>
        </div>
      </div>

      <div
        role={state?.status === "error" ? "alert" : "status"}
        className={state?.status === "error" ? "text-sm text-red-300" : "text-sm text-emerald-300"}
      >
        {state?.message}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="min-h-10 w-fit rounded-md bg-emerald-300 px-4 py-2 text-sm font-semibold text-zinc-950 disabled:opacity-60"
      >
        {pending ? "Savingâ€¦" : link.id ? "Save link" : "Add link"}
      </button>
    </form>
  );
}
