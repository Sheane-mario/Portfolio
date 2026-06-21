import type { Metadata } from "next";
import { connection } from "next/server";

import { LinkControls } from "@/features/links/link-controls";
import {
  type SocialGroupValue,
  socialGroupLabels,
  socialProviderMetadata,
} from "@/features/links/link-metadata";
import { getAdminSocialLinks } from "@/features/links/link.repository";
import {
  SocialLinkForm,
  type SocialLinkEditorValue,
} from "@/features/links/social-link-form";
import { requireAdmin } from "@/lib/auth/require-admin";

export const metadata: Metadata = {
  title: "Social links",
};

const newSocialLink: SocialLinkEditorValue = {
  provider: "LINKEDIN",
  group: "PROFESSIONAL",
  label: socialProviderMetadata.LINKEDIN.label,
  handle: null,
  url: "",
  isActive: true,
  isFeatured: false,
  displayOrder: 0,
  version: 0,
};

export default async function AdminSocialLinksPage() {
  await connection();
  await requireAdmin();
  const links = await getAdminSocialLinks();
  const groups = Object.groupBy(links, (link) => link.group);

  return (
    <div className="grid gap-12">
      <section aria-labelledby="social-links-title">
        <p className="font-mono text-sm text-emerald-300">
          ADMIN / SOCIAL LINKS
        </p>
        <h1 id="social-links-title" className="mt-3 text-4xl font-semibold">
          Social and contact links
        </h1>
        <p className="mt-4 max-w-2xl leading-7 text-zinc-400">
          Active links appear publicly immediately. Deactivate a link to retain
          it privately, or delete it permanently.
        </p>

        <details className="mt-8 border border-zinc-800 bg-zinc-900/40 p-5">
          <summary className="cursor-pointer font-semibold text-emerald-200">
            Add social link
          </summary>
          <div className="mt-6">
            <SocialLinkForm link={newSocialLink} />
          </div>
        </details>
      </section>

      {links.length ? (
        (Object.keys(groups) as SocialGroupValue[]).map((group) => {
          const groupLinks = groups[group] ?? [];

          return (
            <section key={group} aria-labelledby={`admin-group-${group}`}>
              <h2
                id={`admin-group-${group}`}
                className="border-b border-zinc-800 pb-3 text-2xl font-semibold"
              >
                {socialGroupLabels[group]}
              </h2>
              <div className="mt-5 grid gap-4">
                {groupLinks.map((link, index) => (
                  <details
                    key={link.id}
                    className="border border-zinc-800 bg-zinc-900/40 p-5"
                  >
                    <summary className="cursor-pointer font-semibold">
                      {link.label}
                      <span className="ml-3 text-xs font-normal text-zinc-500">
                        {link.isActive ? "Active" : "Inactive"} Â·{" "}
                        {socialProviderMetadata[link.provider].label}
                      </span>
                    </summary>
                    <div className="mt-6 grid gap-5">
                      <SocialLinkForm link={link} />
                      <LinkControls
                        kind="social"
                        id={link.id}
                        version={link.version}
                        label={link.label}
                        canMoveUp={index > 0}
                        canMoveDown={index < groupLinks.length - 1}
                      />
                    </div>
                  </details>
                ))}
              </div>
            </section>
          );
        })
      ) : (
        <p className="text-zinc-400">No social links have been added yet.</p>
      )}
    </div>
  );
}
