"use server";

import { revalidatePath } from "next/cache";

import type { ReadingFormState } from "@/features/reading/reading-form-state";
import {
  deleteMediaAssetIfUnreferenced,
  deleteRemoteMediaFile,
} from "@/features/media/media-cleanup";
import {
  readingFormSchema,
  readingIdentitySchema,
  readingVisibilitySchema,
} from "@/features/reading/reading.schemas";
import { requireAdmin } from "@/lib/auth/require-admin";
import { db } from "@/lib/db";

function checkbox(formData: FormData, name: string) {
  return formData.get(name) === "on";
}

function failure(
  message: string,
  errors: Record<string, string[] | undefined> = {},
  version?: number,
): ReadingFormState {
  return { status: "error", message, errors, version };
}

function revalidateReadingRoutes() {
  revalidatePath("/");
  revalidatePath("/reading");
  revalidatePath("/admin/reading");
}

export async function saveReadingAction(
  _previousState: ReadingFormState,
  formData: FormData,
): Promise<ReadingFormState> {
  await requireAdmin();

  const parsed = readingFormSchema.safeParse({
    id: formData.get("id") || undefined,
    title: formData.get("title"),
    author: formData.get("author"),
    currentSection: formData.get("currentSection"),
    descriptionMarkdown: formData.get("descriptionMarkdown"),
    learningContext: formData.get("learningContext"),
    referenceUrl: formData.get("referenceUrl"),
    coverImageUrl: formData.get("coverImageUrl"),
    isActive: checkbox(formData, "isActive"),
    displayOrder: formData.get("displayOrder"),
    version: formData.get("version"),
  });

  if (!parsed.success) {
    return failure(
      "Correct the highlighted fields and try again.",
      parsed.error.flatten().fieldErrors,
      Number(formData.get("version")) || 0,
    );
  }

  const { id, version, ...data } = parsed.data;

  try {
    if (!id) {
      const created = await db.currentBook.create({
        data,
        select: { version: true },
      });
      revalidateReadingRoutes();
      return {
        status: "success",
        message: data.isActive
          ? "Reading entry connected and visible publicly."
          : "Reading entry saved privately.",
        errors: {},
        version: created.version,
      };
    }

    const updated = await db.currentBook.updateMany({
      where: { id, version },
      data: { ...data, version: { increment: 1 } },
    });

    if (updated.count !== 1) {
      return failure(
        "This entry changed after the editor was opened. Reload the page.",
        {},
        version,
      );
    }

    revalidateReadingRoutes();
    return {
      status: "success",
      message: data.isActive
        ? "Live reading entry saved."
        : "Reading entry saved and hidden publicly.",
      errors: {},
      version: version + 1,
    };
  } catch (error) {
    console.error("Current reading save failed.", error);
    return failure("The reading entry could not be saved.", {}, version);
  }
}

export async function setReadingVisibilityAction(
  _previousState: ReadingFormState,
  formData: FormData,
): Promise<ReadingFormState> {
  await requireAdmin();

  const parsed = readingVisibilitySchema.safeParse({
    id: formData.get("id"),
    version: formData.get("version"),
    isActive: formData.get("isActive") === "true",
  });

  if (!parsed.success || !parsed.data.id) {
    return failure("The visibility request was invalid.");
  }

  const updated = await db.currentBook.updateMany({
    where: { id: parsed.data.id, version: parsed.data.version },
    data: {
      isActive: parsed.data.isActive,
      version: { increment: 1 },
    },
  });

  if (updated.count !== 1) {
    return failure(
      "This entry changed after the page loaded. Reload and try again.",
      {},
      parsed.data.version,
    );
  }

  revalidateReadingRoutes();
  return {
    status: "success",
    message: parsed.data.isActive
      ? "Entry reconnected to the portfolio."
      : "Entry disconnected. No completed-reading history was created.",
    errors: {},
    version: parsed.data.version + 1,
  };
}

export async function deleteReadingAction(formData: FormData) {
  await requireAdmin();

  const parsed = readingIdentitySchema.safeParse({
    id: formData.get("id"),
    version: formData.get("version"),
  });

  if (!parsed.success || !parsed.data.id) return;

  const deleted = await db.$transaction(async (transaction) => {
    const claimed = await transaction.currentBook.updateMany({
      where: { id: parsed.data.id, version: parsed.data.version },
      data: { version: { increment: 1 } },
    });
    if (claimed.count !== 1) return { deleted: false, storageKey: null };

    const book = await transaction.currentBook.findUniqueOrThrow({
      where: { id: parsed.data.id },
      select: { coverImageId: true },
    });

    await transaction.currentBook.delete({ where: { id: parsed.data.id } });
    const storageKey = await deleteMediaAssetIfUnreferenced(
      transaction,
      book.coverImageId,
    );

    return { deleted: true, storageKey };
  });

  if (!deleted.deleted) return;

  await deleteRemoteMediaFile(deleted.storageKey);
  revalidateReadingRoutes();
}
