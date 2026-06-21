import type { Metadata } from "next";
import { ExternalLink, MapPin } from "lucide-react";
import { connection } from "next/server";

import { MarkdownRenderer } from "@/components/content/markdown-renderer";
import { SectionContainer } from "@/components/sections/section-container";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import {
  getProfile,
  getPublicEducation,
} from "@/features/profile/profile.repository";

export const metadata: Metadata = {
  title: "About",
  description:
    "Background, education, interests, and the ideas that shape this technical portfolio.",
};

export const dynamic = "force-dynamic";

function year(date: Date | null) {
  return date?.getUTCFullYear();
}

function dateRange(
  startDate: Date | null,
  endDate: Date | null,
  isCurrent: boolean,
) {
  const start = year(startDate);
  const end = isCurrent ? "Present" : year(endDate);

  if (start && end) return `${start} â€” ${end}`;
  if (start) return `${start} â€”`;
  if (end) return String(end);
  return null;
}

export default async function AboutPage() {
  await connection();
  const [profile, education] = await Promise.all([
    getProfile(),
    getPublicEducation(),
  ]);

  return (
    <>
      <SectionContainer
        container="wide"
        eyebrow="ABOUT / PROFILE"
        title={profile?.fullName ?? "About"}
        description={
          profile?.passionRole ??
          profile?.professionalHeadline ??
          "A closer look at the person and thinking behind the work."
        }
        className="pb-10"
      >
        <div className="flex flex-wrap gap-3">
          {profile?.location ? (
            <span className="inline-flex items-center gap-2 text-sm text-foreground-muted">
              <MapPin aria-hidden="true" className="size-4 text-accent-strong" />
              {profile.location}
            </span>
          ) : null}
          {profile?.mainInterests.map((interest) => (
            <Badge key={interest}>{interest}</Badge>
          ))}
        </div>
      </SectionContainer>

      <div className="border-y border-border bg-surface-1/35">
        <SectionContainer
          container="wide"
          eyebrow="01 / BIOGRAPHY"
          title="The longer version"
        >
          {profile?.aboutIntroMarkdown ? (
            <MarkdownRenderer content={profile.aboutIntroMarkdown} />
          ) : (
            <EmptyState
              title="Biography coming soon"
              description="The owner has not published a long biography yet."
            />
          )}
        </SectionContainer>
      </div>

      <SectionContainer
        container="wide"
        eyebrow="02 / EDUCATION"
        title="Education"
      >
        {education.length ? (
          <ol className="grid gap-px overflow-hidden border border-border bg-border">
            {education.map((item) => {
              const range = dateRange(
                item.startDate,
                item.endDate,
                item.isCurrent,
              );

              return (
                <li
                  key={item.id}
                  className="grid gap-5 bg-surface-1 p-6 md:grid-cols-[minmax(0,1fr)_auto]"
                >
                  <div>
                    <p className="font-mono text-xs tracking-[0.15em] text-accent-strong uppercase">
                      {item.institution}
                    </p>
                    <h2 className="mt-2 font-serif text-2xl font-semibold text-chalk">
                      {item.qualification}
                    </h2>
                    {item.fieldOfStudy ? (
                      <p className="mt-2 text-foreground-muted">
                        {item.fieldOfStudy}
                      </p>
                    ) : null}
                    {item.descriptionMarkdown ? (
                      <MarkdownRenderer
                        content={item.descriptionMarkdown}
                        className="mt-5"
                      />
                    ) : null}
                    {item.institutionUrl ? (
                      <a
                        href={item.institutionUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-strong underline underline-offset-4"
                      >
                        Institution website
                        <ExternalLink aria-hidden="true" className="size-4" />
                      </a>
                    ) : null}
                  </div>
                  <div className="text-sm text-foreground-subtle md:text-right">
                    {range ? <p>{range}</p> : null}
                    {item.location ? <p className="mt-1">{item.location}</p> : null}
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          <EmptyState
            title="Education details are being prepared"
            description="Structured education records will appear here when they are made active."
          />
        )}
      </SectionContainer>

      <div className="border-t border-border bg-surface-1/35">
        <SectionContainer
          container="wide"
          eyebrow="03 / OUTSIDE THE WORK"
          title="Passions and hobbies"
        >
          {profile?.hobbies.length ? (
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {profile.hobbies.map((hobby) => (
                <li
                  key={hobby}
                  className="border border-border bg-surface-1 px-5 py-4 text-foreground-muted"
                >
                  {hobby}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title="More context coming soon"
              description="Hobbies and personal interests have not been added yet."
            />
          )}
        </SectionContainer>
      </div>
    </>
  );
}
