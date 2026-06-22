import type { Metadata } from "next";
import { connection } from "next/server";

import {
  ProjectForm,
  type ProjectEditorValue,
} from "@/features/projects/project-form";
import { getProjectCategories } from "@/features/projects/project.repository";
import { requireAdmin } from "@/lib/auth/require-admin";

export const metadata: Metadata = {
  title: "New project",
};

const newProject: ProjectEditorValue = {
  title: "",
  slug: "",
  summary: null,
  descriptionMarkdown: null,
  repositoryUrl: null,
  demoUrl: null,
  coverImageUrl: null,
  coverImageAltText: "",
  technologies: [],
  status: "DRAFT",
  isFeatured: false,
  displayOrder: 0,
  seoTitle: null,
  seoDescription: null,
  categoryIds: [],
  version: 0,
};

export default async function NewProjectPage() {
  await connection();
  await requireAdmin();
  const categories = await getProjectCategories();

  return (
    <section aria-labelledby="new-project-title">
      <p className="font-mono text-sm text-emerald-300">
        ADMIN / PROJECTS / NEW
      </p>
      <h1 id="new-project-title" className="mt-3 text-4xl font-semibold">
        New project
      </h1>
      <p className="mt-4 mb-9 max-w-2xl leading-7 text-zinc-400">
        Start with a private draft, or complete all publication requirements
        and publish immediately.
      </p>
      <ProjectForm project={newProject} categories={categories} />
    </section>
  );
}
