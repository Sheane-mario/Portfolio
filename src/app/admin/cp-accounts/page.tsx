import type { Metadata } from "next";
import { connection } from "next/server";

import {
  CpAccountForm,
  type CpAccountEditorValue,
} from "@/features/links/cp-account-form";
import { LinkControls } from "@/features/links/link-controls";
import { cpProviderMetadata } from "@/features/links/link-metadata";
import { getAdminCpAccounts } from "@/features/links/link.repository";
import { requireAdmin } from "@/lib/auth/require-admin";

export const metadata: Metadata = {
  title: "Competitive-programming accounts",
};

const newCpAccount: CpAccountEditorValue = {
  provider: "CODEFORCES",
  label: cpProviderMetadata.CODEFORCES.label,
  handle: null,
  url: "",
  isActive: true,
  isFeatured: false,
  displayOrder: 0,
  version: 0,
};

export default async function AdminCpAccountsPage() {
  await connection();
  await requireAdmin();
  const accounts = await getAdminCpAccounts();

  return (
    <section aria-labelledby="cp-accounts-title">
      <p className="font-mono text-sm text-emerald-300">
        ADMIN / CP ACCOUNTS
      </p>
      <h1 id="cp-accounts-title" className="mt-3 text-4xl font-semibold">
        Competitive-programming profiles
      </h1>
      <p className="mt-4 max-w-2xl leading-7 text-zinc-400">
        Active accounts appear on the public competitive-programming page.
      </p>

      <details className="mt-8 border border-zinc-800 bg-zinc-900/40 p-5">
        <summary className="cursor-pointer font-semibold text-emerald-200">
          Add account
        </summary>
        <div className="mt-6">
          <CpAccountForm account={newCpAccount} />
        </div>
      </details>

      <div className="mt-6 grid gap-4">
        {accounts.map((account, index) => (
          <details
            key={account.id}
            className="border border-zinc-800 bg-zinc-900/40 p-5"
          >
            <summary className="cursor-pointer font-semibold">
              {account.label}
              <span className="ml-3 text-xs font-normal text-zinc-500">
                {account.isActive ? "Active" : "Inactive"} Â·{" "}
                {cpProviderMetadata[account.provider].label}
              </span>
            </summary>
            <div className="mt-6 grid gap-5">
              <CpAccountForm account={account} />
              <LinkControls
                kind="cp"
                id={account.id}
                version={account.version}
                label={account.label}
                canMoveUp={index > 0}
                canMoveDown={index < accounts.length - 1}
              />
            </div>
          </details>
        ))}
        {!accounts.length ? (
          <p className="text-zinc-400">No accounts have been added yet.</p>
        ) : null}
      </div>
    </section>
  );
}
