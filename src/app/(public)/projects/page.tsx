import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import { SectionContainer } from "@/components/sections/section-container";
import { EmptyState } from "@/components/ui/empty-state";
import { ProjectCard } from "@/features/projects/project-card";
import {
  getPublicProjectCategories,
  getPublicProjects,
} from "@/features/projects/project.repository";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Published technical projects across software engineering, data science, AI/ML, research, and computation.",
};

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  await connection();
  const { category } = await searchParams;
  const [projects, categories] = await Promise.all([
    getPublicProjects(category),
    getPublicProjectCategories(),
  ]);
  const selectedCategory = categories.find((item) => item.slug === category);

  return (
    <SectionContainer
      container="wide"
      eyebrow="PROJECTS / INDEX"
      title="Selected technical work"
      description="Case studies organized around the problem, the constraints, and the decisions that shaped the result."
    >
      <nav aria-label="Filter projects by category" className="mb-9">
        <p className="mb-3 text-sm font-semibold text-foreground">
          Filter by category
        </p>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/projects"
            aria-current={!category ? "page" : undefined}
            className={cn(
              "min-h-10 border border-border-strong px-4 py-2 text-sm font-medium text-foreground-muted hover:bg-surface-2 hover:text-foreground",
              !category && "border-accent bg-accent-muted text-accent-strong",
            )}
          >
            All
          </Link>
          {categories.map((item) => (
            <Link
              key={item.id}
              href={`/projects?category=${encodeURIComponent(item.slug)}`}
              aria-current={category === item.slug ? "page" : undefined}
              className={cn(
                "min-h-10 border border-border-strong px-4 py-2 text-sm font-medium text-foreground-muted hover:bg-surface-2 hover:text-foreground",
                category === item.slug &&
                  "border-accent bg-accent-muted text-accent-strong",
              )}
            >
              {item.name}
            </Link>
          ))}
        </div>
      </nav>

      <p className="mb-5 text-sm text-foreground-subtle" aria-live="polite">
        {projects.length} published {projects.length === 1 ? "project" : "projects"}
        {selectedCategory ? ` in ${selectedCategory.name}` : ""}
      </p>

      {projects.length ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <EmptyState
          title={
            category
              ? "No published projects in this category"
              : "No projects published yet"
          }
          description={
            category
              ? "Try another category or return to the complete project list."
              : "Published case studies will appear here."
          }
          action={
            category ? (
              <Link
                href="/projects"
                className="text-sm font-semibold text-accent-strong underline underline-offset-4"
              >
                View all projects
              </Link>
            ) : undefined
          }
        />
      )}
    </SectionContainer>
  );
}

