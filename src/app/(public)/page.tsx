import type { Metadata } from "next";
import { ArrowRight, BookOpen, BrainCircuit, Sigma } from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";

import { HeroSection } from "@/components/sections/hero-section";
import { ProjectCard } from "@/features/projects/project-card";
import { SectionContainer } from "@/components/sections/section-container";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardLink,
  CardTitle,
} from "@/components/ui/card";
import { getProfile } from "@/features/profile/profile.repository";
import { getFeaturedProjects } from "@/features/projects/project.repository";
import { JournalCard } from "@/features/math-journal/journal-card";
import { JournalDisclaimer } from "@/features/math-journal/journal-disclaimer";
import { getRecentJournalEntries } from "@/features/math-journal/journal.repository";
import { BlogCard } from "@/features/blog/blog-card";
import { getRecentBlogPosts } from "@/features/blog/blog.repository";

export const metadata: Metadata = {
  title: "Technical Portfolio",
  description:
    "A professional portfolio spanning data science, AI/ML, software engineering, research, and mathematical problem solving.",
};

export const dynamic = "force-dynamic";

const focusAreas = [
  {
    index: "01",
    title: "Data & intelligent systems",
    description:
      "Applied machine learning, data science, and the careful design of systems that turn evidence into useful decisions.",
    tags: ["Data Science", "AI/ML"],
    icon: BrainCircuit,
  },
  {
    index: "02",
    title: "Software & computation",
    description:
      "Maintainable software, algorithms, and computational ideas explored through practical engineering work.",
    tags: ["Computer Science", "Engineering"],
    icon: BookOpen,
  },
  {
    index: "03",
    title: "Research & mathematical play",
    description:
      "Research-minded inquiry, evolutionary computation, and recreational mathematics approached with honest curiosity.",
    tags: ["Research", "Mathematics"],
    icon: Sigma,
  },
] as const;

const collections = [
  {
    eyebrow: "PROJECTS",
    title: "Selected technical work",
    description:
      "Case studies that make the problem, approach, constraints, and engineering decisions legible.",
    href: "/projects",
  },
  {
    eyebrow: "READING",
    title: "What I am studying now",
    description:
      "A current-state view of books and learning resources shaping ongoing work.",
    href: "/reading",
  },
  {
    eyebrow: "MATH JOURNAL",
    title: "Problems worth sitting with",
    description:
      "Recreational mathematical exploration for learning and enjoyment—not a claim of professional practice.",
    href: "/math-journal",
  },
  {
    eyebrow: "WRITING",
    title: "Notes from the workbench",
    description:
      "Technical writing about software, data, research, and lessons learned while building.",
    href: "/blog",
  },
] as const;

export default async function Home() {
  await connection();
  const [
    profile,
    featuredProjects,
    recentJournalEntries,
    recentBlogPosts,
  ] = await Promise.all([
    getProfile(),
    getFeaturedProjects(),
    getRecentJournalEntries(),
    getRecentBlogPosts(),
  ]);

  return (
    <>
      <HeroSection
        fullName={profile?.fullName ?? "Portfolio Owner"}
        headline={profile?.professionalHeadline ?? "Technical portfolio"}
        shortBio={
          profile?.shortBio ??
          "Profile content is being prepared. Explore the work and return soon."
        }
        interests={profile?.mainInterests ?? []}
        profileImageUrl={profile?.profileImageUrl}
      />

      {featuredProjects.length ? (
        <SectionContainer
          container="wide"
          eyebrow="01 / FEATURED PROJECTS"
          title="Selected work"
          description="Published case studies chosen to represent the strongest current work."
          action={
            <Link
              href="/projects"
              className="text-sm font-semibold text-accent-strong underline underline-offset-4"
            >
              View all projects
            </Link>
          }
        >
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {featuredProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </SectionContainer>
      ) : null}

      {recentJournalEntries.length ? (
        <SectionContainer
          container="wide"
          eyebrow="MATH JOURNAL / RECENT"
          title="Recent recreational problem solving"
          description="Published notes on mathematical problems, approaches, and reflections."
          action={
            <Link
              href="/math-journal"
              className="text-sm font-semibold text-accent-strong underline underline-offset-4"
            >
              View the journal
            </Link>
          }
        >
          <JournalDisclaimer compact />
          <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {recentJournalEntries.map((entry) => (
              <JournalCard key={entry.id} entry={entry} />
            ))}
          </div>
        </SectionContainer>
      ) : null}

      {recentBlogPosts.length ? (
        <SectionContainer
          container="wide"
          eyebrow="BLOG / RECENT"
          title="Recent notes from the workbench"
          description="Published writing about software, data, research, and lessons learned while building."
          action={
            <Link
              href="/blog"
              className="text-sm font-semibold text-accent-strong underline underline-offset-4"
            >
              View all posts
            </Link>
          }
        >
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {recentBlogPosts.map((post) => (
              <BlogCard key={post.id} post={post} />
            ))}
          </div>
        </SectionContainer>
      ) : null}

      <SectionContainer
        id="focus"
        eyebrow={`${featuredProjects.length ? "02" : "01"} / AREAS OF FOCUS`}
        title="A broad technical curiosity, held to a precise standard."
        description="The portfolio is organized around connected disciplines rather than a single title: understanding systems, testing ideas, and communicating the result clearly."
        container="wide"
      >
        <div className="grid gap-px overflow-hidden border border-border bg-border md:grid-cols-3">
          {focusAreas.map(
            ({ index, title, description, tags, icon: Icon }) => (
              <Card key={title} className="border-0">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <Icon
                      aria-hidden="true"
                      className="size-6 text-accent-strong"
                      strokeWidth={1.5}
                    />
                    <span className="font-mono text-xs text-foreground-subtle">
                      {index}
                    </span>
                  </div>
                  <CardTitle>{title}</CardTitle>
                  <CardDescription>{description}</CardDescription>
                </CardHeader>
                <CardFooter className="justify-start">
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <Badge key={tag}>{tag}</Badge>
                    ))}
                  </div>
                </CardFooter>
              </Card>
            ),
          )}
        </div>
      </SectionContainer>

      <div className="border-y border-border bg-surface-1/50">
        <SectionContainer
          eyebrow={`${featuredProjects.length ? "03" : "02"} / EXPLORE`}
          title="The work, the learning, and the questions between them."
          description="Each collection has a distinct editorial purpose while sharing one restrained visual language."
          container="wide"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            {collections.map(({ eyebrow, title, description, href }) => (
              <Card key={href} className="min-h-64">
                <CardHeader>
                  <p className="font-mono text-xs tracking-[0.18em] text-accent-strong">
                    {eyebrow}
                  </p>
                  <CardTitle className="text-2xl">{title}</CardTitle>
                  <CardDescription className="max-w-lg text-base leading-7">
                    {description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="h-px flex-1 bg-linear-to-b from-transparent to-border/20" />
                <CardFooter>
                  <CardLink href={href}>Open collection</CardLink>
                </CardFooter>
              </Card>
            ))}
          </div>
        </SectionContainer>
      </div>

      <SectionContainer container="wide" className="py-14 sm:py-16">
        <div className="grid gap-8 border border-border-strong bg-accent-muted px-6 py-8 sm:px-8 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p className="font-mono text-xs tracking-[0.2em] text-accent-strong uppercase">
              A living portfolio
            </p>
            <h2 className="mt-3 font-serif text-2xl font-semibold text-chalk sm:text-3xl">
              Context matters as much as output.
            </h2>
            <p className="mt-3 max-w-2xl leading-7 text-foreground-muted">
              Read the background, interests, and learning philosophy that
              connect the individual pieces of work.
            </p>
          </div>
          <Link
            href="/about"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-accent px-5 py-3 text-sm font-semibold text-background transition-colors hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            Read about me
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </SectionContainer>
    </>
  );
}
