import type { Metadata } from "next";
import { connection } from "next/server";

import { SectionContainer } from "@/components/sections/section-container";
import { EmptyState } from "@/components/ui/empty-state";
import {
  type SocialGroupValue,
  socialGroupLabels,
} from "@/features/links/link-metadata";
import { getPublicSocialLinks } from "@/features/links/link.repository";
import { PlatformCard } from "@/features/links/platform-card";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Professional, research, social, freelance, and direct contact destinations.",
};

export default async function ContactPage() {
  await connection();
  const links = await getPublicSocialLinks();
  const groups = Object.groupBy(links, (link) => link.group);

  return (
    <SectionContainer
      container="wide"
      eyebrow="CONTACT / LINKS"
      title="Find me elsewhere"
      description="Active professional, research, social, freelance, and direct-contact destinations."
    >
      {links.length ? (
        <div className="grid gap-12">
          {(Object.keys(groups) as SocialGroupValue[]).map((group) => (
            <section key={group} aria-labelledby={`contact-${group}`}>
              <h2
                id={`contact-${group}`}
                className="mb-5 border-b border-border pb-3 font-serif text-2xl font-semibold text-chalk"
              >
                {socialGroupLabels[group]}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {groups[group]?.map((link) => (
                  <PlatformCard
                    key={link.id}
                    kind="social"
                    provider={link.provider}
                    label={link.label}
                    handle={link.handle}
                    url={link.url}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No active contact links"
          description="Contact destinations will appear here when they are connected."
        />
      )}
    </SectionContainer>
  );
}
