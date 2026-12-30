"use server";

import { revalidatePath } from "next/cache";

import type { CategoryFormState } from "@/features/projects/category-form-state";
import {
  categoryDeleteSchema,
  categoryFormSchema,
  normalizeCategoryNameKey,
} from "@/features/projects/category.schemas";
import { requireAdmin } from "@/lib/auth/require-admin";
import { db } from "@/lib/db";

function checkbox(formData: FormData, name: string) {
  return formData.get(name) === "on";
}

function errorState(
  message: string,
  errors: Record<string, string[] | undefined> = {},
  version?: number,
): CategoryFormState {
  return { status: "error", message, errors, version };
}

function successState(message: string, version?: number): CategoryFormState {
  return { status: "success", message, errors: {}, version };
}

function getUniqueConstraintField(error: unknown): "name" | "slug" | null {
  if (
    typeof error !== "object" ||
    error === null ||
    !("code" in error) ||
    error.code !== "P2002"
  ) {
    return null;
  }

  const target =
    "meta" in error &&
    typeof error.meta === "object" &&
    error.meta !== null &&
    "target" in error.meta
      ? error.meta.target
      : undefined;

  const targetText = Array.isArray(target)
    ? target.join(",")
    : String(target ?? "");

  if (targetText.includes("nameKey")) return "name";
  return "slug";
}

function revalidateCategoryRoutes() {
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath("/admin/projects");
  revalidatePath("/admin/projects/new");
  revalidatePath("/admin/project-categories");
}

export async function saveCategoryAction(
  _previousState: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  await requireAdmin();

  const parsed = categoryFormSchema.safeParse({
    id: formData.get("id") || undefined,
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    displayOrder: formData.get("displayOrder"),
    isActive: checkbox(formData, "isActive"),
    version: formData.get("version"),
  });

  if (!parsed.success) {
    return errorState(
      "Correct the highlighted fields and try again.",
      parsed.error.flatten().fieldErrors,
      Number(formData.get("version")) || 0,
    );
  }

  const { id, version, ...data } = parsed.data;
  const nameKey = normalizeCategoryNameKey(data.name);

  try {
    if (!id) {
      const created = await db.category.create({
        data: {
          ...data,
          nameKey,
        },
        select: { version: true },
      });

      revalidateCategoryRoutes();
      return successState("Category created.", created.version);
    }

    const updated = await db.category.updateMany({
      where: { id, version },
      data: {
        ...data,
        nameKey,
        version: { increment: 1 },
      },
    });

    if (updated.count !== 1) {
      return errorState(
        "This category changed after the editor was opened. Reload the page.",
        {},
        version,
      );
    }

    revalidateCategoryRoutes();
    return successState(
      data.isActive
        ? "Category saved and active for project assignment."
        : "Category saved and deactivated for new project assignments.",
      version + 1,
    );
  } catch (error) {
    const conflictField = getUniqueConstraintField(error);
    if (conflictField === "name") {
      return errorState(
        "Another category already uses this name.",
        { name: ["Choose a unique category name."] },
        version,
      );
    }
    if (conflictField === "slug") {
      return errorState(
        "Another category already uses this slug.",
        { slug: ["Choose a unique slug."] },
        version,
      );
    }

    console.error("Category save failed.", error);
    return errorState("The category could not be saved.", {}, version);
  }
}

export async function deleteCategoryAction(
  _previousState: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  await requireAdmin();

  const parsed = categoryDeleteSchema.safeParse({
    id: formData.get("id"),
    version: formData.get("version"),
  });

  if (!parsed.success) {
    return errorState("The delete request was invalid.");
  }

  const { id, version } = parsed.data;

  try {
    const outcome = await db.$transaction(async (transaction) => {
      const existing = await transaction.category.findUnique({
        where: { id },
        select: {
          version: true,
          _count: { select: { projects: true } },
        },
      });

      if (!existing || existing.version !== version) {
        return { kind: "stale" as const };
      }

      if (existing._count.projects > 0) {
        return {
          kind: "assigned" as const,
          count: existing._count.projects,
        };
      }

      const deleted = await transaction.category.deleteMany({
        where: { id, version },
      });

      if (deleted.count !== 1) {
        return { kind: "stale" as const };
      }

      return { kind: "deleted" as const };
    });

    if (outcome.kind === "stale") {
      return errorState(
        "This category changed after the page loaded. Reload and try again.",
      );
    }

    if (outcome.kind === "assigned") {
      const plural = outcome.count === 1 ? "project" : "projects";
      return errorState(
        `Cannot delete this category while it is assigned to ${outcome.count} ${plural}. Detach it from those ${plural} first.`,
      );
    }

    revalidateCategoryRoutes();
    return successState("Category deleted.");
  } catch (error) {
    console.error("Category delete failed.", error);
    return errorState("The category could not be deleted.");
  }
}
