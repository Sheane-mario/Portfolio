import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import { getAdminProjects } from "@/features/projects/project.repository";
import { requireAdmin } from "@/lib/auth/require-admin";

export const metadata: Metadata = {
  title: "Projects",
};

const statusStyles = {
  DRAFT: "border-zinc-600 text-zinc-300",
  PUBLISHED: "border-emerald-500/50 text-emerald-300",
  ARCHIVED: "border-amber-500/50 text-amber-300",
} as const;

export default async function AdminProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ deleted?: string; error?: string }>;
}) {
  await connection();
  await requireAdmin();
  const [projects, messages] = await Promise.all([
    getAdminProjects(),
    searchParams,
  ]);

  return (
    <section aria-labelledby="projects-admin-title">
      <div className="flex flex-col justify-between gap-5 border-b border-zinc-800 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-sm text-emerald-300">
            ADMIN / PROJECTS
          </p>
          <h1 id="projects-admin-title" className="mt-3 text-4xl font-semibold">
            Projects
          </h1>
          <p className="mt-3 max-w-2xl text-zinc-400">
            Draft, publish, archive, edit, and permanently remove project case
            studies.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/project-categories"
            className="inline-flex min-h-11 items-center justify-center rounded-md border border-zinc-700 px-5 py-3 text-sm font-semibold text-zinc-100 hover:bg-zinc-900"
          >
            Manage categories
          </Link>
          <Link
            href="/admin/projects/new"
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-emerald-300 px-5 py-3 text-sm font-semibold text-zinc-950"
          >
            New project
          </Link>
        </div>
      </div>

      {messages.deleted ? (
        <p className="mt-5 text-sm text-emerald-300" role="status">
          Project deleted.
        </p>
      ) : null}
      {messages.error ? (
        <p className="mt-5 text-sm text-red-300" role="alert">
          The project could not be deleted because the editor was stale or the
          request was invalid.
        </p>
      ) : null}

      {projects.length ? (
        <div className="mt-7 overflow-x-auto border border-zinc-800">
          <table className="w-full min-w-[48rem] border-collapse text-left text-sm">
            <thead className="bg-zinc-900 text-zinc-400">
              <tr>
                <th className="px-4 py-3 font-medium">Project</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Categories</th>
                <th className="px-4 py-3 font-medium">Updated</th>
                <th className="px-4 py-3 font-medium">Published</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr key={project.id} className="border-t border-zinc-800">
                  <td className="px-4 py-4">
                    <p className="font-semibold text-zinc-100">
                      {project.title}
                    </p>
                    <p className="mt-1 font-mono text-xs text-zinc-500">
                      /projects/{project.slug}
                    </p>
                    {project.isFeatured ? (
                      <p className="mt-1 text-xs text-emerald-300">Featured</p>
                    ) : null}
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex border px-2 py-1 font-mono text-xs ${statusStyles[project.status]}`}
                    >
                      {project.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-zinc-400">
                    {project.categories
                      .map(({ category }) => category.name)
                      .join(", ") || "None"}
                  </td>
                  <td className="px-4 py-4 text-zinc-400">
                    {project.updatedAt.toLocaleDateString("en", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </td>
                  <td className="px-4 py-4 text-zinc-400">
                    {project.publishedAt
                      ? project.publishedAt.toLocaleDateString("en", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })
                      : "â€”"}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex gap-3">
                      <Link
                        href={`/admin/projects/${project.id}/edit`}
                        className="font-semibold text-emerald-300 underline underline-offset-4"
                      >
                        Edit
                      </Link>
                      {project.status === "PUBLISHED" ? (
                        <Link
                          href={`/projects/${project.slug}`}
                          className="text-zinc-300 underline underline-offset-4"
                        >
                          View live
                        </Link>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-7 border border-dashed border-zinc-700 p-10 text-center">
          <h2 className="text-xl font-semibold">No projects yet</h2>
          <p className="mt-2 text-zinc-400">
            Create the first draft to begin building the portfolio.
          </p>
        </div>
      )}
    </section>
  );
}
