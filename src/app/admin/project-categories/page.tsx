import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import {
  CategoryForm,
  type CategoryEditorValue,
} from "@/features/projects/category-form";
import { DeleteCategoryForm } from "@/features/projects/delete-category-form";
import { getAdminProjectCategories } from "@/features/projects/project.repository";
import { requireAdmin } from "@/lib/auth/require-admin";

export const metadata: Metadata = {
  title: "Project categories",
};

const newCategory: CategoryEditorValue = {
  name: "",
  slug: "",
  description: null,
  displayOrder: 0,
  isActive: true,
  version: 0,
};

export default async function AdminProjectCategoriesPage() {
  await connection();
  await requireAdmin();
  const categories = await getAdminProjectCategories();

  return (
    <section aria-labelledby="project-categories-title">
      <div className="flex flex-col justify-between gap-5 border-b border-zinc-800 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-sm text-emerald-300">
            ADMIN / PROJECTS / CATEGORIES
          </p>
          <h1
            id="project-categories-title"
            className="mt-3 text-4xl font-semibold"
          >
            Project categories
          </h1>
          <p className="mt-3 max-w-2xl leading-7 text-zinc-400">
            Manage reusable categories for organizing and filtering published
            projects. At least one category is required before publishing a
            project.
          </p>
        </div>
        <Link
          href="/admin/projects"
          className="inline-flex min-h-11 items-center justify-center rounded-md border border-zinc-700 px-5 py-3 text-sm font-semibold text-zinc-100 hover:bg-zinc-900"
        >
          Back to projects
        </Link>
      </div>

      <details
        open={!categories.length}
        className="mt-8 border border-zinc-800 bg-zinc-900/40 p-5"
      >
        <summary className="cursor-pointer font-semibold text-emerald-200">
          Add category
        </summary>
        <div className="mt-6">
          <CategoryForm category={newCategory} />
        </div>
      </details>

      <div className="mt-6 grid gap-4">
        {categories.map((category) => (
          <details
            key={category.id}
            className="border border-zinc-800 bg-zinc-900/40 p-5"
          >
            <summary className="cursor-pointer font-semibold">
              {category.name}
              <span className="ml-3 text-xs font-normal text-zinc-500">
                {category.isActive ? "Active" : "Inactive"} ·{" "}
                {category._count.projects}{" "}
                {category._count.projects === 1 ? "project" : "projects"} · /
                {category.slug}
              </span>
            </summary>
            <div className="mt-6 grid gap-5">
              <CategoryForm category={category} />
              <DeleteCategoryForm
                id={category.id}
                version={category.version}
                name={category.name}
                projectCount={category._count.projects}
              />
            </div>
          </details>
        ))}

        {!categories.length ? (
          <p className="text-zinc-400">
            No project categories exist yet. Create one above to assign to
            projects.
          </p>
        ) : null}
      </div>
    </section>
  );
}
