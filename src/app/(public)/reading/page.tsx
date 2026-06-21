import type { Metadata } from "next";
import { connection } from "next/server";

import { SectionContainer } from "@/components/sections/section-container";
import { EmptyState } from "@/components/ui/empty-state";
import { getProfile } from "@/features/profile/profile.repository";
import { BookCard } from "@/features/reading/book-card";
import { getPublicReading } from "@/features/reading/reading.repository";

export const metadata: Metadata = {
  title: "Current Reading",
  description:
    "Books and learning resources currently shaping ongoing technical work.",
};

export default async function ReadingPage() {
  await connection();
  const [books, profile] = await Promise.all([
    getPublicReading(),
    getProfile(),
  ]);

  return (
    <SectionContainer
      container="wide"
      eyebrow="READING / CURRENT"
      title="What I am reading now"
      description={
        profile?.readingIntro ??
        "Books and learning resources currently shaping experiments, decisions, and ongoing work."
      }
    >
      {books.length ? (
        <div className="grid gap-6 xl:grid-cols-2">
          {books.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="The reading desk is between books"
          description="There are no active books connected right now. New current reading will appear here when it is ready to share."
        />
      )}
    </SectionContainer>
  );
}
