"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import type { BlogFormState } from "@/features/blog/blog-form-state";
import {
  deleteMediaAssetIfUnreferenced,
  deleteRemoteMediaFile,
} from "@/features/media/media-cleanup";
import {
  blogFormSchema,
  blogIdentitySchema,
  type BlogFormValues,
} from "@/features/blog/blog.schemas";
import { BlogStatus } from "@/generated/prisma/client";
import { requireAdmin } from "@/lib/auth/require-admin";
import { db } from "@/lib/db";

class StaleBlogPostError extends Error {}

function failure(
  message: string,
  errors: Record<string, string[] | undefined> = {},
  version?: number,
): BlogFormState {
  return { status: "error", message, errors, version };
}

function inputFrom(formData: FormData) {
  return {
    id: formData.get("id") || undefined,
    title: formData.get("title"),
    slug: formData.get("slug"),
    excerpt: formData.get("excerpt"),
    bodyMarkdown: formData.get("bodyMarkdown"),
    coverImageUrl: formData.get("coverImageUrl"),
    status: formData.get("status"),
    publishedAt: formData.get("publishedAt"),
    seoTitle: formData.get("seoTitle"),
    seoDescription: formData.get("seoDescription"),
    version: formData.get("version"),
  };
}

function blogData(data: BlogFormValues, existingPublishedAt: Date | null) {
  const publishedAt =
    data.status === "PUBLISHED"
      ? (data.publishedAt ?? existingPublishedAt ?? new Date())
      : (data.publishedAt ?? existingPublishedAt);

  return {
    title: data.title,
    slug: data.slug,
    excerpt: data.excerpt,
    bodyMarkdown: data.bodyMarkdown,
    coverImageUrl: data.coverImageUrl,
    status: BlogStatus[data.status],
    publishedAt,
    seoTitle: data.seoTitle,
    seoDescription: data.seoDescription,
  };
}

function revalidateBlogRoutes(...slugs: Array<string | null | undefined>) {
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/admin/blog");
  for (const slug of new Set(slugs.filter(Boolean))) {
    revalidatePath(`/blog/${slug}`);
  }
}

function isUniqueConstraintError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

export async function saveBlogPostAction(
  _previousState: BlogFormState,
  formData: FormData,
): Promise<BlogFormState> {
  await requireAdmin();
  const parsed = blogFormSchema.safeParse(inputFrom(formData));

  if (!parsed.success) {
    return failure(
      "Correct the highlighted fields and try again.",
      parsed.error.flatten().fieldErrors,
      Number(formData.get("version")) || 0,
    );
  }

  const { id, version } = parsed.data;

  if (!id) {
    let post: { id: string; slug: string };
    try {
      post = await db.blogPost.create({
        data: blogData(parsed.data, null),
        select: { id: true, slug: true },
      });
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        return failure(
          "That slug is already used by another blog post.",
          { slug: ["Choose a unique slug."] },
          version,
        );
      }
      console.error("Blog post creation failed.", error);
      return failure("The blog post could not be created.", {}, version);
    }

    revalidateBlogRoutes(post.slug);
    redirect(`/admin/blog/${post.id}/edit?created=1`);
  }

  try {
    const result = await db.$transaction(async (transaction) => {
      const existing = await transaction.blogPost.findUnique({
        where: { id },
        select: { slug: true, version: true, publishedAt: true },
      });

      if (!existing || existing.version !== version) {
        throw new StaleBlogPostError();
      }

      const updated = await transaction.blogPost.updateMany({
        where: { id, version },
        data: {
          ...blogData(parsed.data, existing.publishedAt),
          version: { increment: 1 },
        },
      });

      if (updated.count !== 1) throw new StaleBlogPostError();
      return {
        oldSlug: existing.slug,
        newSlug: parsed.data.slug,
        version: version + 1,
      };
    });

    revalidateBlogRoutes(result.oldSlug, result.newSlug);
    return {
      status: "success",
      message:
        parsed.data.status === "PUBLISHED"
          ? "Live blog post saved."
          : parsed.data.status === "ARCHIVED"
            ? "Blog post archived and removed from public pages."
            : "Draft saved.",
      errors: {},
      version: result.version,
    };
  } catch (error) {
    if (error instanceof StaleBlogPostError) {
      return failure(
        "This post changed after the editor was opened. Reload the latest version.",
        {},
        version,
      );
    }
    if (isUniqueConstraintError(error)) {
      return failure(
        "That slug is already used by another blog post.",
        { slug: ["Choose a unique slug."] },
        version,
      );
    }
    console.error("Blog post save failed.", error);
    return failure("The blog post could not be saved.", {}, version);
  }
}

export async function deleteBlogPostAction(formData: FormData) {
  await requireAdmin();
  const parsed = blogIdentitySchema.safeParse({
    id: formData.get("id"),
    version: formData.get("version"),
  });

  if (!parsed.success) redirect("/admin/blog?error=invalid-delete");

  const deleted = await db.$transaction(async (transaction) => {
    const claimed = await transaction.blogPost.updateMany({
      where: { id: parsed.data.id, version: parsed.data.version },
      data: { version: { increment: 1 } },
    });
    if (claimed.count !== 1) return null;

    const post = await transaction.blogPost.findUniqueOrThrow({
      where: { id: parsed.data.id },
      select: { slug: true, coverImageId: true },
    });

    await transaction.blogPost.delete({ where: { id: parsed.data.id } });
    const storageKey = await deleteMediaAssetIfUnreferenced(
      transaction,
      post.coverImageId,
    );

    return { slug: post.slug, storageKey };
  });

  if (!deleted) {
    redirect("/admin/blog?error=stale-delete");
  }

  await deleteRemoteMediaFile(deleted.storageKey);
  revalidateBlogRoutes(deleted.slug);
  redirect("/admin/blog?deleted=1");
}
