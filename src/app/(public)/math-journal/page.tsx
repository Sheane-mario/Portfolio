import type { Metadata } from "next";
import { connection } from "next/server";

import { SectionContainer } from "@/components/sections/section-container";
import { EmptyState } from "@/components/ui/empty-state";
import { JournalCard } from "@/features/math-journal/journal-card";
import { JournalDisclaimer } from "@/features/math-journal/journal-disclaimer";
import { getPublicJournalEntries } from "@/features/math-journal/journal.repository";
import { getProfile } from "@/features/profile/profile.repository";

export const metadata: Metadata = {
  title: "Math Problem Journal",
  description:
    "A recreational mathematical problem-solving journal for curiosity, learning, and fun.",
};

export default async function MathJournalPage() {
  await connection();
  const [entries, profile] = await Promise.all([
    getPublicJournalEntries(),
    getProfile(),
  ]);

  return (
    <SectionContainer
      container="wide"
      eyebrow="MATH JOURNAL / INDEX"
      title="Problems worth sitting with"
      description={
        profile?.mathJournalIntro ??
        "Notes from recreational mathematical problem solving."
      }
    >
      <JournalDisclaimer />

      {entries.length ? (
        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {entries.map((entry) => (
            <JournalCard key={entry.id} entry={entry} />
          ))}
        </div>
      ) : (
        <EmptyState
          className="mt-8"
          title="No published problems yet"
          description="Recreational problem-solving notes will appear here after they are ready to share."
        />
      )}
    </SectionContainer>
  );
}
