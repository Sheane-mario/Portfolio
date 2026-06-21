"use server";

import { revalidatePath } from "next/cache";

import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/require-admin";
import {
  aboutFormSchema,
  educationFormSchema,
  profileFormSchema,
} from "@/features/profile/profile.schemas";
import { PROFILE_KEY } from "@/features/profile/profile.repository";
import type { FormState } from "@/features/profile/form-state";

function invalidState(
  message: string,
  errors: Record<string, string[] | undefined> = {},
): FormState {
  return { status: "error", message, errors };
}

function successState(message: string): FormState {
  return { status: "success", message, errors: {} };
}

function checkbox(formData: FormData, name: string) {
  return formData.get(name) === "on";
}

function profileCreateDefaults() {
  return {
    key: PROFILE_KEY,
    projectsIntro: null,
    readingIntro: null,
    mathJournalIntro: null,
    certificationsIntro: null,
    blogIntro: null,
  };
}

async function revalidateProfilePages() {
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/admin/profile");
  revalidatePath("/admin/about");
}

export async function updateProfileAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();

  const parsed = profileFormSchema.safeParse({
    fullName: formData.get("fullName"),
    professionalHeadline: formData.get("professionalHeadline"),
    shortBio: formData.get("shortBio"),
    location: formData.get("location"),
    profileImageUrl: formData.get("profileImageUrl"),
    mainInterests: formData.get("mainInterests"),
    version: formData.get("version"),
  });

  if (!parsed.success) {
    return invalidState(
      "Correct the highlighted fields and try again.",
      parsed.error.flatten().fieldErrors,
    );
  }

  const { version, ...data } = parsed.data;
  const existing = await db.profile.findUnique({
    where: { key: PROFILE_KEY },
    select: { id: true, version: true },
  });

  if (!existing) {
    if (version !== 0) {
      return invalidState("This profile changed. Reload the latest version.");
    }

    await db.profile.create({
      data: {
        ...profileCreateDefaults(),
        ...data,
        aboutIntroMarkdown: "Tell visitors more about your work and interests.",
      },
    });
  } else {
    const result = await db.profile.updateMany({
      where: { id: existing.id, version },
      data: { ...data, version: { increment: 1 } },
    });

    if (result.count !== 1) {
      return invalidState("This profile changed. Reload the latest version.");
    }
  }

  await revalidateProfilePages();
  return successState("Profile saved. Public pages now use these details.");
}

export async function updateAboutAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();

  const parsed = aboutFormSchema.safeParse({
    passionRole: formData.get("passionRole"),
    aboutIntroMarkdown: formData.get("aboutIntroMarkdown"),
    hobbies: formData.get("hobbies"),
    version: formData.get("version"),
  });

  if (!parsed.success) {
    return invalidState(
      "Correct the highlighted fields and try again.",
      parsed.error.flatten().fieldErrors,
    );
  }

  const { version, ...data } = parsed.data;
  const existing = await db.profile.findUnique({
    where: { key: PROFILE_KEY },
    select: { id: true, version: true },
  });

  if (!existing) {
    if (version !== 0) {
      return invalidState("This profile changed. Reload the latest version.");
    }

    await db.profile.create({
      data: {
        ...profileCreateDefaults(),
        ...data,
        fullName: "Portfolio Owner",
        professionalHeadline: "Technical portfolio",
        shortBio: "Profile details are ready to be completed.",
        mainInterests: [],
      },
    });
  } else {
    const result = await db.profile.updateMany({
      where: { id: existing.id, version },
      data: { ...data, version: { increment: 1 } },
    });

    if (result.count !== 1) {
      return invalidState("This profile changed. Reload the latest version.");
    }
  }

  await revalidateProfilePages();
  return successState("About content saved and visible publicly.");
}

function educationInput(formData: FormData) {
  return {
    id: formData.get("id") || undefined,
    institution: formData.get("institution"),
    qualification: formData.get("qualification"),
    fieldOfStudy: formData.get("fieldOfStudy"),
    location: formData.get("location"),
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate"),
    isCurrent: checkbox(formData, "isCurrent"),
    descriptionMarkdown: formData.get("descriptionMarkdown"),
    institutionUrl: formData.get("institutionUrl"),
    isActive: checkbox(formData, "isActive"),
    displayOrder: formData.get("displayOrder"),
    version: formData.get("version"),
  };
}

function asDate(value: string | null) {
  return value ? new Date(`${value}T00:00:00.000Z`) : null;
}

function educationData(data: ReturnType<typeof educationFormSchema.parse>) {
  return {
    institution: data.institution,
    qualification: data.qualification,
    fieldOfStudy: data.fieldOfStudy,
    location: data.location,
    startDate: asDate(data.startDate),
    endDate: data.isCurrent ? null : asDate(data.endDate),
    isCurrent: data.isCurrent,
    descriptionMarkdown: data.descriptionMarkdown,
    institutionUrl: data.institutionUrl,
    isActive: data.isActive,
    displayOrder: data.displayOrder,
  };
}

export async function saveEducationAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();

  const parsed = educationFormSchema.safeParse(educationInput(formData));

  if (!parsed.success) {
    return invalidState(
      "Correct the highlighted education fields and try again.",
      parsed.error.flatten().fieldErrors,
    );
  }

  const { id, version } = parsed.data;
  const data = educationData(parsed.data);

  if (!id) {
    await db.education.create({ data });
  } else {
    const result = await db.education.updateMany({
      where: { id, version },
      data: { ...data, version: { increment: 1 } },
    });

    if (result.count !== 1) {
      return invalidState(
        "This education record changed or was removed. Reload the page.",
      );
    }
  }

  revalidatePath("/about");
  revalidatePath("/admin/about");
  return successState(id ? "Education updated." : "Education added.");
}

export async function deleteEducationAction(formData: FormData) {
  await requireAdmin();

  const parsed = educationFormSchema.pick({ id: true, version: true }).safeParse({
    id: formData.get("id"),
    version: formData.get("version"),
  });

  if (!parsed.success || !parsed.data.id) {
    return;
  }

  await db.education.deleteMany({
    where: { id: parsed.data.id, version: parsed.data.version },
  });

  revalidatePath("/about");
  revalidatePath("/admin/about");
}
