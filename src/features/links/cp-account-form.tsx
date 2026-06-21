"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { saveCpAccountAction } from "@/features/links/link.actions";
import { initialLinkFormState } from "@/features/links/link-form-state";
import {
  cpProviderMetadata,
  cpProviders,
  type CpProviderValue,
} from "@/features/links/link-metadata";

export type CpAccountEditorValue = {
  id?: string;
  provider: CpProviderValue;
  label: string;
  handle: string | null;
  url: string;
  isActive: boolean;
  isFeatured: boolean;
  displayOrder: number;
  version: number;
};

export function CpAccountForm({
  account,
}: {
  account: CpAccountEditorValue;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    saveCpAccountAction,
    initialLinkFormState,
  );
  const errors = state?.errors ?? {};
  const [provider, setProvider] = useState(account.provider);
  const [label, setLabel] = useState(account.label);
  const version = state?.version ?? account.version;

  useEffect(() => {
    if (state?.status === "success") router.refresh();
  }, [router, state?.status]);

  return (
    <form action={formAction} className="grid gap-5">
      {account.id ? <input type="hidden" name="id" value={account.id} /> : null}
      <input type="hidden" name="version" value={version} />

      <div className="grid gap-5 md:grid-cols-2">
        <div className="admin-field">
          <label htmlFor={`cp-provider-${account.id ?? "new"}`}>Platform</label>
          <select
            id={`cp-provider-${account.id ?? "new"}`}
            name="provider"
            value={provider}
            onChange={(event) => {
              const next = event.target.value as CpProviderValue;
              setProvider(next);
              if (!account.id) setLabel(cpProviderMetadata[next].label);
            }}
          >
            {cpProviders.map((value) => (
              <option key={value} value={value}>
                {cpProviderMetadata[value].label}
              </option>
            ))}
          </select>
        </div>

        <div className="admin-field">
          <label htmlFor={`cp-label-${account.id ?? "new"}`}>Label</label>
          <input
            id={`cp-label-${account.id ?? "new"}`}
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
          <label htmlFor={`cp-handle-${account.id ?? "new"}`}>
            Username or handle
          </label>
          <input
            id={`cp-handle-${account.id ?? "new"}`}
            name="handle"
            defaultValue={account.handle ?? ""}
            maxLength={120}
          />
        </div>

        <div className="admin-field">
          <label htmlFor={`cp-order-${account.id ?? "new"}`}>
            Display order
          </label>
          <input
            id={`cp-order-${account.id ?? "new"}`}
            name="displayOrder"
            type="number"
            min={0}
            defaultValue={account.displayOrder}
          />
        </div>
      </div>

      <div className="admin-field">
        <label htmlFor={`cp-url-${account.id ?? "new"}`}>
          Profile URL
        </label>
        <input
          id={`cp-url-${account.id ?? "new"}`}
          name="url"
          type="url"
          defaultValue={account.url}
          maxLength={2048}
          required
          placeholder="https://â€¦"
        />
        {errors.url?.map((error) => (
          <p key={error} className="admin-field-error">{error}</p>
        ))}
      </div>

      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2 text-sm">
          <input name="isActive" type="checkbox" defaultChecked={account.isActive} />
          Active publicly
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            name="isFeatured"
            type="checkbox"
            defaultChecked={account.isFeatured}
          />
          Featured
        </label>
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
        {pending ? "Savingâ€¦" : account.id ? "Save account" : "Add account"}
      </button>
    </form>
  );
}
