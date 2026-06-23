"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { ProjectStatus, type Prisma } from "@/generated/prisma/client";
import {
  deleteMediaAssetIfUnreferenced,
  deleteRemoteMediaFile,
} from "@/features/media/media-cleanup";
import type { ProjectFormState } from "@/features/projects/project-form-state";
import {
  projectFormSchema,
  type ProjectFormValues,
} from "@/features/projects/project.schemas";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/require-admin";

class StaleProjectError extends Error {}
class InvalidCategoryError extends Error {}

function checkbox(formData: FormData, name: string) {
  return formData.get(name) === "on";
}

function projectInput(formData: FormData) {
  return {
    id: formData.get("id") || undefined,
    title: formData.get("title"),
    slug: formData.get("slug"),
    summary: formData.get("summary"),
    descriptionMarkdown: formData.get("descriptionMarkdown"),
    repositoryUrl: formData.get("repositoryUrl"),
    demoUrl: formData.get("demoUrl"),
    coverImageUrl: formData.get("coverImageUrl"),
    technologies: formData.get("technologies"),
    status: formData.get("status"),
    isFeatured: checkbox(formData, "isFeatured"),
    displayOrder: formData.get("displayOrder"),
    categoryIds: [...new Set(formData.getAll("categoryIds"))],
    seoTitle: formData.get("seoTitle"),
    seoDescription: formData.get("seoDescription"),
    version: formData.get("version"),
  };
}

function projectData(
  data: ProjectFormValues,
  publishedAt: Date | null,
) {
  return {
    title: data.title,
    slug: data.slug,
    summary: data.summary,
    descriptionMarkdown: data.descriptionMarkdown,
    repositoryUrl: data.repositoryUrl,
    demoUrl: data.demoUrl,
    coverImageUrl: data.coverImageUrl,
    technologies: data.technologies,
    status: ProjectStatus[data.status],
    isFeatured: data.isFeatured,
    displayOrder: data.displayOrder,
    publishedAt:
      data.status === "PUBLISHED" ? (publishedAt ?? new Date()) : publishedAt,
    seoTitle: data.seoTitle,
    seoDescription: data.seoDescription,
  };
}

function failure(
  message: string,
  errors: Record<string, string[] | undefined> = {},
  version?: number,
): ProjectFormState {
  return { status: "error", message, errors, version };
}

function isUniqueConstraintError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

async function validateCategories(
  categoryIds: string[],
  transaction: Prisma.TransactionClient,
) {
  if (!categoryIds.length) return;

  const count = await transaction.category.count({
    where: { id: { in: categoryIds } },
  });

  if (count !== categoryIds.length) {
    throw new InvalidCategoryError();
  }
}

function revalidateProjectRoutes(...slugs: Array<string | null | undefined>) {
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath("/admin/projects");

  for (const slug of new Set(slugs.filter(Boolean))) {
    revalidatePath(`/projects/${slug}`);
  }
}

export async function saveProjectAction(
  _previousState: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  await requireAdmin();

  const parsed = projectFormSchema.safeParse(projectInput(formData));

  if (!parsed.success) {
    return failure(
      "Correct the highlighted fields and try again.",
      parsed.error.flatten().fieldErrors,
      Number(formData.get("version")) || 0,
    );
  }

  const { id, version, categoryIds } = parsed.data;

  if (!id) {
    let project: { id: string; slug: string };

    try {
      project = await db.$transaction(async (transaction) => {
        await validateCategories(categoryIds, transaction);

        return transaction.project.create({
          data: {
            ...projectData(parsed.data, null),
            categories: {
              create: categoryIds.map((categoryId, displayOrder) => ({
                categoryId,
                displayOrder,
              })),
            },
          },
          select: { id: true, slug: true },
        });
      });

    } catch (error) {
      if (error instanceof InvalidCategoryError) {
        return failure(
          "One or more selected categories no longer exist. Reload and try again.",
          { categoryIds: ["Select valid categories."] },
          version,
        );
      }

      if (isUniqueConstraintError(error)) {
        return failure(
          "That slug is already used by another project.",
          { slug: ["Choose a unique slug."] },
          version,
        );
      }

      console.error("Project creation failed.", error);
      return failure("The project could not be created. Try again.", {}, version);
    }

    revalidateProjectRoutes(project.slug);
    redirect(`/admin/projects/${project.id}/edit?created=1`);
  }

  try {
    const result = await db.$transaction(async (transaction) => {
      await validateCategories(categoryIds, transaction);

      const existing = await transaction.project.findUnique({
        where: { id },
        select: {
          id: true,
          slug: true,
          version: true,
          publishedAt: true,
        },
      });

      if (!existing || existing.version !== version) {
        throw new StaleProjectError();
      }

      const update = await transaction.project.updateMany({
        where: { id, version },
        data: {
          ...projectData(parsed.data, existing.publishedAt),
          version: { increment: 1 },
        },
      });

      if (update.count !== 1) {
        throw new StaleProjectError();
      }

      await transaction.projectCategory.deleteMany({
        where: { projectId: id },
      });

      if (categoryIds.length) {
        await transaction.projectCategory.createMany({
          data: categoryIds.map((categoryId, displayOrder) => ({
            projectId: id,
            categoryId,
            displayOrder,
          })),
        });
      }

      return {
        oldSlug: existing.slug,
        newSlug: parsed.data.slug,
        version: version + 1,
      };
    });

    revalidateProjectRoutes(result.oldSlug, result.newSlug);
    return {
      status: "success",
      message:
        parsed.data.status === "PUBLISHED"
          ? "Live project saved."
          : parsed.data.status === "ARCHIVED"
            ? "Project archived and removed from public pages."
            : "Draft saved.",
      errors: {},
      version: result.version,
    };
  } catch (error) {
    if (error instanceof StaleProjectError) {
      return failure(
        "This project changed after the editor was opened. Reload the latest version.",
        {},
        version,
      );
    }

    if (error instanceof InvalidCategoryError) {
      return failure(
        "One or more selected categories no longer exist. Reload and try again.",
        { categoryIds: ["Select valid categories."] },
        version,
      );
    }

    if (isUniqueConstraintError(error)) {
      return failure(
        "That slug is already used by another project.",
        { slug: ["Choose a unique slug."] },
        version,
      );
    }

    console.error("Project save failed.", error);
    return failure(
      "The project could not be saved. Try again.",
      {},
      version,
    );
  }
}

export async function deleteProjectAction(formData: FormData) {
  await requireAdmin();

  const parsed = projectFormSchema
    .pick({ id: true, version: true })
    .safeParse({
      id: formData.get("id"),
      version: formData.get("version"),
    });

  if (!parsed.success || !parsed.data.id) {
    redirect("/admin/projects?error=invalid-delete");
  }

  const deleted = await db.$transaction(async (transaction) => {
    const claimed = await transaction.project.updateMany({
      where: { id: parsed.data.id, version: parsed.data.version },
      data: { version: { increment: 1 } },
    });
    if (claimed.count !== 1) return null;

    const project = await transaction.project.findUniqueOrThrow({
      where: { id: parsed.data.id },
      select: { slug: true, coverImageId: true },
    });

    await transaction.project.delete({ where: { id: parsed.data.id } });
    const storageKey = await deleteMediaAssetIfUnreferenced(
      transaction,
      project.coverImageId,
    );

    return { slug: project.slug, storageKey };
  });

  if (!deleted) {
    redirect("/admin/projects?error=stale-delete");
  }

  await deleteRemoteMediaFile(deleted.storageKey);
  revalidateProjectRoutes(deleted.slug);
  redirect("/admin/projects?deleted=1");
}
