import type { Metadata } from "next";
import { connection } from "next/server";

import { SectionContainer } from "@/components/sections/section-container";
import { EmptyState } from "@/components/ui/empty-state";
import { getPublicCpAccounts } from "@/features/links/link.repository";
import { PlatformCard } from "@/features/links/platform-card";

export const metadata: Metadata = {
  title: "Competitive Programming",
  description:
    "Active competitive-programming profiles across online problem-solving platforms.",
};

export default async function CompetitiveProgrammingPage() {
  await connection();
  const accounts = await getPublicCpAccounts();

  return (
    <SectionContainer
      container="wide"
      eyebrow="PROFILES / COMPETITIVE PROGRAMMING"
      title="Competitive programming"
      description="Problem-solving profiles and practice accounts, presented as ongoing technical learning."
    >
      {accounts.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {accounts.map((account) => (
            <PlatformCard
              key={account.id}
              kind="cp"
              provider={account.provider}
              label={account.label}
              handle={account.handle}
              url={account.url}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No active competitive-programming profiles"
          description="Connected problem-solving profiles will appear here."
        />
      )}
    </SectionContainer>
  );
}

