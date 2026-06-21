import type { Metadata } from "next";
import { connection } from "next/server";

import { SectionContainer } from "@/components/sections/section-container";
import { EmptyState } from "@/components/ui/empty-state";
import { CertificationCard } from "@/features/certifications/certification-card";
import { getPublicCertifications } from "@/features/certifications/certification.repository";
import { getProfile } from "@/features/profile/profile.repository";

export const metadata: Metadata = {
  title: "Certifications",
  description:
    "Published certifications, credentials, and learning milestones.",
};

export default async function CertificationsPage() {
  await connection();
  const [certifications, profile] = await Promise.all([
    getPublicCertifications(),
    getProfile(),
  ]);

  return (
    <SectionContainer
      container="wide"
      eyebrow="CERTIFICATIONS / INDEX"
      title="Credentials and learning milestones"
      description={
        profile?.certificationsIntro ??
        "Selected certifications with context on what was learned."
      }
    >
      {certifications.length ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {certifications.map((certification) => (
            <CertificationCard
              key={certification.id}
              certification={certification}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No certifications published yet"
          description="Published credentials and their learning context will appear here."
        />
      )}
    </SectionContainer>
  );
}
