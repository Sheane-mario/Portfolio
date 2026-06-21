import type { Metadata } from "next";
import { ArrowLeft, Code2, ExternalLink } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { MarkdownRenderer } from "@/components/content/markdown-renderer";
import { SectionContainer } from "@/components/sections/section-container";
import { Badge } from "@/components/ui/badge";
import { ProjectCover } from "@/features/projects/project-cover";
import { getPublicProject } from "@/features/projects/project.repository";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const project = await getPublicProject(slug);

  if (!project) {
    return { title: "Project not found" };
  }

  return {
    title: project.seoTitle ?? project.title,
    description: project.seoDescription ?? project.summary ?? undefined,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const project = await getPublicProject(slug);

  if (!project) notFound();

  return (
    <>
      <SectionContainer container="wide" className="pb-10">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-sm font-semibold text-accent-strong underline underline-offset-4"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          All projects
        </Link>

        <div className="mt-9 grid gap-9 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.65fr)] lg:items-center">
          <div>
            <div className="flex flex-wrap gap-2">
              {project.categories.map(({ category }) => (
                <Badge key={category.id}>{category.name}</Badge>
              ))}
              {project.isFeatured ? (
                <Badge variant="accent">Featured</Badge>
              ) : null}
            </div>
            <h1 className="mt-6 max-w-4xl font-serif text-4xl leading-tight font-semibold text-chalk sm:text-6xl">
              {project.title}
            </h1>
            {project.summary ? (
              <p className="mt-6 max-w-3xl text-lg leading-8 text-foreground-muted">
                {project.summary}
              </p>
            ) : null}

            <div className="mt-8 flex flex-wrap gap-3">
              {project.repositoryUrl ? (
                <a
                  href={project.repositoryUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-md bg-accent px-5 py-3 text-sm font-semibold text-background"
                >
                  <Code2 aria-hidden="true" className="size-4" />
                  View repository
                </a>
              ) : null}
              {project.demoUrl ? (
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border-strong bg-surface-1 px-5 py-3 text-sm font-semibold text-foreground"
                >
                  <ExternalLink aria-hidden="true" className="size-4" />
                  Open live project
                </a>
              ) : null}
            </div>
          </div>

          <ProjectCover
            src={project.coverImageUrl}
            alt={`${project.title} cover`}
          />
        </div>
      </SectionContainer>

      <div className="border-y border-border bg-surface-1/35">
        <SectionContainer
          container="wide"
          eyebrow="CASE STUDY"
          title="Project details"
        >
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_16rem]">
            <MarkdownRenderer
              content={
                project.descriptionMarkdown ?? "Project details coming soon."
              }
            />
            {project.technologies.length ? (
              <aside>
                <h2 className="font-mono text-xs tracking-[0.18em] text-accent-strong uppercase">
                  Technologies
                </h2>
                <ul className="mt-4 grid gap-2">
                  {project.technologies.map((technology) => (
                    <li
                      key={technology}
                      className="border-b border-border py-2 text-sm text-foreground-muted"
                    >
                      {technology}
                    </li>
                  ))}
                </ul>
              </aside>
            ) : null}
          </div>
        </SectionContainer>
      </div>
    </>
  );
}
