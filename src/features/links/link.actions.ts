"use server";

import { revalidatePath } from "next/cache";

import type { LinkFormState } from "@/features/links/link-form-state";
import { reorderByDirection } from "@/features/links/link-order";
import {
  cpAccountFormSchema,
  reorderSchema,
  socialLinkFormSchema,
} from "@/features/links/link.schemas";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/require-admin";

function checkbox(formData: FormData, name: string) {
  return formData.get(name) === "on";
}

function errorState(
  message: string,
  errors: Record<string, string[] | undefined> = {},
  version?: number,
): LinkFormState {
  return { status: "error", message, errors, version };
}

function successState(message: string, version?: number): LinkFormState {
  return { status: "success", message, errors: {}, version };
}

function isUniqueConstraintError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

function revalidateSocialLinks() {
  revalidatePath("/");
  revalidatePath("/contact");
  revalidatePath("/admin/social-links");
}

function revalidateCpAccounts() {
  revalidatePath("/competitive-programming");
  revalidatePath("/admin/cp-accounts");
}

export async function saveSocialLinkAction(
  _previousState: LinkFormState,
  formData: FormData,
): Promise<LinkFormState> {
  await requireAdmin();

  const parsed = socialLinkFormSchema.safeParse({
    id: formData.get("id") || undefined,
    provider: formData.get("provider"),
    group: formData.get("group"),
    label: formData.get("label"),
    handle: formData.get("handle"),
    url: formData.get("url"),
    isActive: checkbox(formData, "isActive"),
    isFeatured: checkbox(formData, "isFeatured"),
    displayOrder: formData.get("displayOrder"),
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

  try {
    if (!id) {
      const created = await db.socialLink.create({
        data,
        select: { version: true },
      });
      revalidateSocialLinks();
      return successState("Social link added.", created.version);
    }

    const updated = await db.socialLink.updateMany({
      where: { id, version },
      data: { ...data, version: { increment: 1 } },
    });

    if (updated.count !== 1) {
      return errorState(
        "This link changed after the editor was opened. Reload the page.",
        {},
        version,
      );
    }

    revalidateSocialLinks();
    return successState(
      data.isActive
        ? "Social link saved and visible publicly."
        : "Social link saved and hidden publicly.",
      version + 1,
    );
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return errorState(
        "This platform and destination combination already exists.",
        { url: ["Use a different destination."] },
        version,
      );
    }

    console.error("Social link save failed.", error);
    return errorState("The social link could not be saved.", {}, version);
  }
}

export async function deleteSocialLinkAction(formData: FormData) {
  await requireAdmin();
  const parsed = socialLinkFormSchema
    .pick({ id: true, version: true })
    .safeParse({
      id: formData.get("id"),
      version: formData.get("version"),
    });

  if (!parsed.success || !parsed.data.id) return;

  await db.socialLink.deleteMany({
    where: { id: parsed.data.id, version: parsed.data.version },
  });
  revalidateSocialLinks();
}

export async function reorderSocialLinkAction(
  _previousState: LinkFormState,
  formData: FormData,
): Promise<LinkFormState> {
  await requireAdmin();
  const parsed = reorderSchema.safeParse({
    id: formData.get("id"),
    version: formData.get("version"),
    direction: formData.get("direction"),
  });
  if (!parsed.success) return errorState("The reorder request was invalid.");

  const current = await db.socialLink.findUnique({
    where: { id: parsed.data.id },
    select: { group: true },
  });
  if (!current) return errorState("This link no longer exists.");

  const rows = await db.socialLink.findMany({
    where: { group: current.group },
    orderBy: [{ displayOrder: "asc" }, { label: "asc" }, { id: "asc" }],
  });
  const reordered = reorderByDirection(
    rows,
    parsed.data.id,
    parsed.data.version,
    parsed.data.direction,
  );
  if (!reordered) {
    return errorState(
      "The link order changed after this page loaded. Reload and try again.",
    );
  }

  try {
    await db.$transaction(async (transaction) => {
      for (const [displayOrder, row] of reordered.entries()) {
        const result = await transaction.socialLink.updateMany({
          where: { id: row.id, version: row.version },
          data: { displayOrder, version: { increment: 1 } },
        });
        if (result.count !== 1) {
          throw new Error("stale-order");
        }
      }
    });
  } catch {
    return errorState(
      "The link order changed after this page loaded. Reload and try again.",
    );
  }
  revalidateSocialLinks();
  return successState("Link order updated.");
}

export async function saveCpAccountAction(
  _previousState: LinkFormState,
  formData: FormData,
): Promise<LinkFormState> {
  await requireAdmin();

  const parsed = cpAccountFormSchema.safeParse({
    id: formData.get("id") || undefined,
    provider: formData.get("provider"),
    label: formData.get("label"),
    handle: formData.get("handle"),
    url: formData.get("url"),
    isActive: checkbox(formData, "isActive"),
    isFeatured: checkbox(formData, "isFeatured"),
    displayOrder: formData.get("displayOrder"),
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

  try {
    if (!id) {
      const created = await db.competitiveProgrammingProfile.create({
        data,
        select: { version: true },
      });
      revalidateCpAccounts();
      return successState("Competitive-programming account added.", created.version);
    }

    const updated = await db.competitiveProgrammingProfile.updateMany({
      where: { id, version },
      data: { ...data, version: { increment: 1 } },
    });

    if (updated.count !== 1) {
      return errorState(
        "This account changed after the editor was opened. Reload the page.",
        {},
        version,
      );
    }

    revalidateCpAccounts();
    return successState(
      data.isActive
        ? "Account saved and visible publicly."
        : "Account saved and hidden publicly.",
      version + 1,
    );
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return errorState(
        "This platform and destination combination already exists.",
        { url: ["Use a different destination."] },
        version,
      );
    }

    console.error("Competitive-programming account save failed.", error);
    return errorState("The account could not be saved.", {}, version);
  }
}

export async function deleteCpAccountAction(formData: FormData) {
  await requireAdmin();
  const parsed = cpAccountFormSchema
    .pick({ id: true, version: true })
    .safeParse({
      id: formData.get("id"),
      version: formData.get("version"),
    });

  if (!parsed.success || !parsed.data.id) return;

  await db.competitiveProgrammingProfile.deleteMany({
    where: { id: parsed.data.id, version: parsed.data.version },
  });
  revalidateCpAccounts();
}

export async function reorderCpAccountAction(
  _previousState: LinkFormState,
  formData: FormData,
): Promise<LinkFormState> {
  await requireAdmin();
  const parsed = reorderSchema.safeParse({
    id: formData.get("id"),
    version: formData.get("version"),
    direction: formData.get("direction"),
  });
  if (!parsed.success) return errorState("The reorder request was invalid.");

  const rows = await db.competitiveProgrammingProfile.findMany({
    orderBy: [{ displayOrder: "asc" }, { label: "asc" }, { id: "asc" }],
  });
  const reordered = reorderByDirection(
    rows,
    parsed.data.id,
    parsed.data.version,
    parsed.data.direction,
  );
  if (!reordered) {
    return errorState(
      "The account order changed after this page loaded. Reload and try again.",
    );
  }

  try {
    await db.$transaction(async (transaction) => {
      for (const [displayOrder, row] of reordered.entries()) {
        const result =
          await transaction.competitiveProgrammingProfile.updateMany({
            where: { id: row.id, version: row.version },
            data: { displayOrder, version: { increment: 1 } },
          });
        if (result.count !== 1) {
          throw new Error("stale-order");
        }
      }
    });
  } catch {
    return errorState(
      "The account order changed after this page loaded. Reload and try again.",
    );
  }
  revalidateCpAccounts();
  return successState("Account order updated.");
}
