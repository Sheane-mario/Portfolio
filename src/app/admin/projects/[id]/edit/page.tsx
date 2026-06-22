import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { z } from "zod";

import { DeleteProjectForm } from "@/features/projects/delete-project-form";
import {
  ProjectForm,
  type ProjectEditorValue,
} from "@/features/projects/project-form";
import {
  getAdminProject,
  getProjectCategories,
} from "@/features/projects/project.repository";
import { requireAdmin } from "@/lib/auth/require-admin";

export const metadata: Metadata = {
  title: "Edit project",
};

export default async function EditProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  await connection();
  await requireAdmin();
  const { id } = await params;

  if (!z.string().uuid().safeParse(id).success) notFound();

  const [project, categories, messages] = await Promise.all([
    getAdminProject(id),
    getProjectCategories(),
    searchParams,
  ]);

  if (!project) notFound();

  const editorValue: ProjectEditorValue = {
    ...project,
    coverImageAltText: project.coverImage?.altText ?? "",
    categoryIds: project.categories.map((item) => item.categoryId),
  };

  return (
    <section aria-labelledby="edit-project-title">
      <div className="flex flex-col justify-between gap-5 border-b border-zinc-800 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-sm text-emerald-300">
            ADMIN / PROJECTS / EDIT
          </p>
          <h1 id="edit-project-title" className="mt-3 text-4xl font-semibold">
            {project.title}
          </h1>
          <p className="mt-3 text-zinc-400">
            Status: {project.status.toLocaleLowerCase("en-US")}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {project.status === "PUBLISHED" ? (
            <Link
              href={`/projects/${project.slug}`}
              className="inline-flex min-h-10 items-center rounded-md border border-zinc-700 px-4 py-2 text-sm font-semibold"
            >
              View live
            </Link>
          ) : null}
          <DeleteProjectForm
            id={project.id}
            version={project.version}
            title={project.title}
          />
        </div>
      </div>

      {messages.created ? (
        <p className="mt-5 text-sm text-emerald-300" role="status">
          Project created. Continue editing below.
        </p>
      ) : null}

      <div className="mt-9">
        <ProjectForm project={editorValue} categories={categories} />
      </div>
    </section>
  );
}
