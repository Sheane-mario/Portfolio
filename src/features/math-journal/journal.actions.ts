"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import type { JournalFormState } from "@/features/math-journal/journal-form-state";
import {
  journalFormSchema,
  journalIdentitySchema,
  type JournalFormValues,
} from "@/features/math-journal/journal.schemas";
import {
  AnswerAvailability,
  MathSolutionStatus,
  PublishStatus,
} from "@/generated/prisma/client";
import { requireAdmin } from "@/lib/auth/require-admin";
import { db } from "@/lib/db";

class StaleJournalEntryError extends Error {}

function checkbox(formData: FormData, name: string) {
  return formData.get(name) === "on";
}

function failure(
  message: string,
  errors: Record<string, string[] | undefined> = {},
  version?: number,
): JournalFormState {
  return { status: "error", message, errors, version };
}

function inputFrom(formData: FormData) {
  return {
    id: formData.get("id") || undefined,
    title: formData.get("title"),
    slug: formData.get("slug"),
    excerpt: formData.get("excerpt"),
    sourceName: formData.get("sourceName"),
    sourceUrl: formData.get("sourceUrl"),
    problemMarkdown: formData.get("problemMarkdown"),
    approachMarkdown: formData.get("approachMarkdown"),
    challengesMarkdown: formData.get("challengesMarkdown"),
    solutionMarkdown: formData.get("solutionMarkdown"),
    solutionStatus: formData.get("solutionStatus"),
    officialAnswerExists: checkbox(formData, "officialAnswerExists"),
    officialAnswerMarkdown: formData.get("officialAnswerMarkdown"),
    aiAssistanceUsed: checkbox(formData, "aiAssistanceUsed"),
    aiToolName: formData.get("aiToolName"),
    aiRoleSummary: formData.get("aiRoleSummary"),
    aiApproachMarkdown: formData.get("aiApproachMarkdown"),
    eleganceAssessmentMarkdown: formData.get("eleganceAssessmentMarkdown"),
    myPerspectiveMarkdown: formData.get("myPerspectiveMarkdown"),
    comparativeAssessmentMarkdown: formData.get(
      "comparativeAssessmentMarkdown",
    ),
    reflectionMarkdown: formData.get("reflectionMarkdown"),
    topics: formData.get("topics"),
    status: formData.get("status"),
    seoTitle: formData.get("seoTitle"),
    seoDescription: formData.get("seoDescription"),
    version: formData.get("version"),
  };
}

function journalData(data: JournalFormValues, publishedAt: Date | null) {
  return {
    title: data.title,
    slug: data.slug,
    excerpt: data.excerpt,
    sourceName: data.sourceName,
    sourceUrl: data.sourceUrl,
    problemMarkdown: data.problemMarkdown,
    approachMarkdown: data.approachMarkdown,
    challengesMarkdown: data.challengesMarkdown,
    solutionMarkdown: data.solutionMarkdown,
    solutionStatus: MathSolutionStatus[data.solutionStatus],
    answerAvailability: data.officialAnswerExists
      ? AnswerAvailability.AVAILABLE
      : AnswerAvailability.NOT_AVAILABLE,
    referenceAnswerMarkdown: data.officialAnswerExists
      ? data.officialAnswerMarkdown
      : null,
    aiAssistanceUsed: data.aiAssistanceUsed,
    aiToolName: data.aiAssistanceUsed ? data.aiToolName : null,
    aiRoleSummary: data.aiAssistanceUsed ? data.aiRoleSummary : null,
    aiApproachMarkdown: data.aiAssistanceUsed
      ? data.aiApproachMarkdown
      : null,
    eleganceAssessmentMarkdown: data.eleganceAssessmentMarkdown,
    alternativePerspectiveMarkdown: data.myPerspectiveMarkdown,
    comparativeAssessmentMarkdown: data.comparativeAssessmentMarkdown,
    conclusionMarkdown: data.reflectionMarkdown,
    topics: data.topics,
    status: PublishStatus[data.status],
    publishedAt:
      data.status === "PUBLISHED" ? (publishedAt ?? new Date()) : publishedAt,
    seoTitle: data.seoTitle,
    seoDescription: data.seoDescription,
  };
}

function revalidateJournalRoutes(...slugs: Array<string | null | undefined>) {
  revalidatePath("/");
  revalidatePath("/math-journal");
  revalidatePath("/admin/math-journal");
  for (const slug of new Set(slugs.filter(Boolean))) {
    revalidatePath(`/math-journal/${slug}`);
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

export async function saveJournalEntryAction(
  _previousState: JournalFormState,
  formData: FormData,
): Promise<JournalFormState> {
  await requireAdmin();
  const parsed = journalFormSchema.safeParse(inputFrom(formData));

  if (!parsed.success) {
    return failure(
      "Correct the highlighted fields and try again.",
      parsed.error.flatten().fieldErrors,
      Number(formData.get("version")) || 0,
    );
  }

  const { id, version } = parsed.data;

  if (!id) {
    let entry: { id: string; slug: string };

    try {
      entry = await db.mathProblemEntry.create({
        data: journalData(parsed.data, null),
        select: { id: true, slug: true },
      });
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        return failure(
          "That slug is already used by another journal entry.",
          { slug: ["Choose a unique slug."] },
          version,
        );
      }

      console.error("Math journal creation failed.", error);
      return failure(
        "The journal entry could not be created. Try again.",
        {},
        version,
      );
    }

    revalidateJournalRoutes(entry.slug);
    redirect(`/admin/math-journal/${entry.id}/edit?created=1`);
  }

  try {
    const result = await db.$transaction(async (transaction) => {
      const existing = await transaction.mathProblemEntry.findUnique({
        where: { id },
        select: { slug: true, version: true, publishedAt: true },
      });

      if (!existing || existing.version !== version) {
        throw new StaleJournalEntryError();
      }

      const updated = await transaction.mathProblemEntry.updateMany({
        where: { id, version },
        data: {
          ...journalData(parsed.data, existing.publishedAt),
          version: { increment: 1 },
        },
      });

      if (updated.count !== 1) throw new StaleJournalEntryError();

      return {
        oldSlug: existing.slug,
        newSlug: parsed.data.slug,
        version: version + 1,
      };
    });

    revalidateJournalRoutes(result.oldSlug, result.newSlug);
    return {
      status: "success",
      message:
        parsed.data.status === "PUBLISHED"
          ? "Live journal entry saved."
          : "Private draft saved.",
      errors: {},
      version: result.version,
    };
  } catch (error) {
    if (error instanceof StaleJournalEntryError) {
      return failure(
        "This entry changed after the editor was opened. Reload the latest version.",
        {},
        version,
      );
    }

    if (isUniqueConstraintError(error)) {
      return failure(
        "That slug is already used by another journal entry.",
        { slug: ["Choose a unique slug."] },
        version,
      );
    }

    console.error("Math journal save failed.", error);
    return failure("The journal entry could not be saved.", {}, version);
  }
}

export async function deleteJournalEntryAction(formData: FormData) {
  await requireAdmin();
  const parsed = journalIdentitySchema.safeParse({
    id: formData.get("id"),
    version: formData.get("version"),
  });

  if (!parsed.success || !parsed.data.id) {
    redirect("/admin/math-journal?error=invalid-delete");
  }

  const existing = await db.mathProblemEntry.findUnique({
    where: { id: parsed.data.id },
    select: { slug: true },
  });
  const deleted = await db.mathProblemEntry.deleteMany({
    where: { id: parsed.data.id, version: parsed.data.version },
  });

  if (deleted.count !== 1) {
    redirect("/admin/math-journal?error=stale-delete");
  }

  revalidateJournalRoutes(existing?.slug);
  redirect("/admin/math-journal?deleted=1");
}
