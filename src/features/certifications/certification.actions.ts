"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import type { CertificationFormState } from "@/features/certifications/certification-form-state";
import {
  deleteMediaAssetIfUnreferenced,
  deleteRemoteMediaFile,
} from "@/features/media/media-cleanup";
import {
  certificationFormSchema,
  certificationIdentitySchema,
  type CertificationFormValues,
} from "@/features/certifications/certification.schemas";
import { PublishStatus } from "@/generated/prisma/client";
import { requireAdmin } from "@/lib/auth/require-admin";
import { db } from "@/lib/db";

class StaleCertificationError extends Error {}

function failure(
  message: string,
  errors: Record<string, string[] | undefined> = {},
  version?: number,
): CertificationFormState {
  return { status: "error", message, errors, version };
}

function inputFrom(formData: FormData) {
  return {
    id: formData.get("id") || undefined,
    title: formData.get("title"),
    issuer: formData.get("issuer"),
    issueDate: formData.get("issueDate"),
    credentialId: formData.get("credentialId"),
    credentialUrl: formData.get("credentialUrl"),
    certificateImageUrl: formData.get("certificateImageUrl"),
    imageAltText: formData.get("imageAltText"),
    descriptionMarkdown: formData.get("descriptionMarkdown"),
    displayOrder: formData.get("displayOrder"),
    status: formData.get("status"),
    version: formData.get("version"),
  };
}

function certificationData(
  data: CertificationFormValues,
  publishedAt: Date | null,
) {
  return {
    title: data.title,
    issuer: data.issuer,
    issueDate: data.issueDate,
    credentialId: data.credentialId,
    verificationUrl: data.credentialUrl,
    contextMarkdown: data.descriptionMarkdown,
    certificateImageUrl: data.certificateImageUrl,
    imageAltText: data.imageAltText,
    displayOrder: data.displayOrder,
    status: PublishStatus[data.status],
    publishedAt:
      data.status === "PUBLISHED" ? (publishedAt ?? new Date()) : publishedAt,
  };
}

function revalidateCertificationRoutes() {
  revalidatePath("/");
  revalidatePath("/certifications");
  revalidatePath("/admin/certifications");
}

export async function saveCertificationAction(
  _previousState: CertificationFormState,
  formData: FormData,
): Promise<CertificationFormState> {
  await requireAdmin();
  const parsed = certificationFormSchema.safeParse(inputFrom(formData));

  if (!parsed.success) {
    return failure(
      "Correct the highlighted fields and try again.",
      parsed.error.flatten().fieldErrors,
      Number(formData.get("version")) || 0,
    );
  }

  const { id, version } = parsed.data;

  if (!id) {
    let certification: { id: string };

    try {
      certification = await db.certification.create({
        data: certificationData(parsed.data, null),
        select: { id: true },
      });
    } catch (error) {
      console.error("Certification creation failed.", error);
      return failure(
        "The certification could not be created. Try again.",
        {},
        version,
      );
    }

    revalidateCertificationRoutes();
    redirect(`/admin/certifications/${certification.id}/edit?created=1`);
  }

  try {
    const result = await db.$transaction(async (transaction) => {
      const existing = await transaction.certification.findUnique({
        where: { id },
        select: { version: true, publishedAt: true },
      });

      if (!existing || existing.version !== version) {
        throw new StaleCertificationError();
      }

      const updated = await transaction.certification.updateMany({
        where: { id, version },
        data: {
          ...certificationData(parsed.data, existing.publishedAt),
          version: { increment: 1 },
        },
      });

      if (updated.count !== 1) throw new StaleCertificationError();
      return version + 1;
    });

    revalidateCertificationRoutes();
    return {
      status: "success",
      message:
        parsed.data.status === "PUBLISHED"
          ? "Live certification saved."
          : "Certification saved privately.",
      errors: {},
      version: result,
    };
  } catch (error) {
    if (error instanceof StaleCertificationError) {
      return failure(
        "This certification changed after the editor was opened. Reload the latest version.",
        {},
        version,
      );
    }

    console.error("Certification save failed.", error);
    return failure(
      "The certification could not be saved. Try again.",
      {},
      version,
    );
  }
}

export async function hideCertificationAction(formData: FormData) {
  await requireAdmin();
  const parsed = certificationIdentitySchema.safeParse({
    id: formData.get("id"),
    version: formData.get("version"),
  });

  if (!parsed.success) {
    redirect("/admin/certifications?error=invalid-hide");
  }

  const updated = await db.certification.updateMany({
    where: {
      id: parsed.data.id,
      version: parsed.data.version,
      status: PublishStatus.PUBLISHED,
    },
    data: {
      status: PublishStatus.DRAFT,
      version: { increment: 1 },
    },
  });

  if (updated.count !== 1) {
    redirect("/admin/certifications?error=stale-hide");
  }

  revalidateCertificationRoutes();
  redirect("/admin/certifications?hidden=1");
}

export async function deleteCertificationAction(formData: FormData) {
  await requireAdmin();
  const parsed = certificationIdentitySchema.safeParse({
    id: formData.get("id"),
    version: formData.get("version"),
  });

  if (!parsed.success) {
    redirect("/admin/certifications?error=invalid-delete");
  }

  const deleted = await db.$transaction(async (transaction) => {
    const claimed = await transaction.certification.updateMany({
      where: { id: parsed.data.id, version: parsed.data.version },
      data: { version: { increment: 1 } },
    });
    if (claimed.count !== 1) return null;

    const certification = await transaction.certification.findUniqueOrThrow({
      where: { id: parsed.data.id },
      select: { imageId: true },
    });

    await transaction.certification.delete({
      where: { id: parsed.data.id },
    });
    const storageKey = await deleteMediaAssetIfUnreferenced(
      transaction,
      certification.imageId,
    );
    return { deleted: true, storageKey };
  });

  if (!deleted) {
    redirect("/admin/certifications?error=stale-delete");
  }

  await deleteRemoteMediaFile(deleted.storageKey);
  revalidateCertificationRoutes();
  redirect("/admin/certifications?deleted=1");
}
