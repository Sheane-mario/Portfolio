import { z } from "zod";

export const journalPublishStatuses = ["DRAFT", "PUBLISHED"] as const;
export const journalSolutionStatuses = [
  "UNSOLVED",
  "IN_PROGRESS",
  "SOLVED_INDEPENDENTLY",
  "SOLVED_WITH_ASSISTANCE",
  "REVIEWED_EXISTING_SOLUTION",
] as const;

const optionalText = (maximum: number) =>
  z
    .string()
    .trim()
    .max(maximum)
    .transform((value) => value || null);

const optionalHttpsUrl = z
  .string()
  .trim()
  .max(2048)
  .refine((value) => {
    if (!value) return true;
    if (!URL.canParse(value)) return false;
    return new URL(value).protocol === "https:";
  }, "Enter a valid HTTPS URL.")
  .transform((value) => value || null);

export function slugifyJournal(value: string) {
  return value
    .normalize("NFKD")
    .toLocaleLowerCase("en-US")
    .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

export function parseTopics(value: unknown) {
  if (typeof value !== "string") return [];

  const unique = new Map<string, string>();
  for (const item of value.split(/[\n,]/)) {
    const topic = item.trim();
    const key = topic.toLocaleLowerCase("en-US");
    if (topic && !unique.has(key)) unique.set(key, topic);
  }

  return [...unique.values()];
}

export const journalFormSchema = z
  .object({
    id: z.string().uuid().optional(),
    title: z.string().trim().min(1, "Title is required.").max(160),
    slug: z
      .string()
      .trim()
      .min(1, "Slug is required.")
      .max(120)
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Use lowercase letters, numbers, and single hyphens.",
      ),
    excerpt: optionalText(500),
    sourceName: optionalText(160),
    sourceUrl: optionalHttpsUrl,
    problemMarkdown: optionalText(200_000),
    approachMarkdown: optionalText(200_000),
    challengesMarkdown: optionalText(200_000),
    solutionMarkdown: optionalText(200_000),
    solutionStatus: z.enum(journalSolutionStatuses),
    officialAnswerExists: z.boolean(),
    officialAnswerMarkdown: optionalText(200_000),
    aiAssistanceUsed: z.boolean(),
    aiToolName: optionalText(160),
    aiRoleSummary: optionalText(2_000),
    aiApproachMarkdown: optionalText(200_000),
    eleganceAssessmentMarkdown: optionalText(200_000),
    myPerspectiveMarkdown: optionalText(200_000),
    comparativeAssessmentMarkdown: optionalText(200_000),
    reflectionMarkdown: optionalText(200_000),
    topics: z.preprocess(parseTopics, z.array(z.string().max(120)).max(40)),
    status: z.enum(journalPublishStatuses),
    seoTitle: optionalText(70),
    seoDescription: optionalText(200),
    version: z.coerce.number().int().min(0),
  })
  .superRefine((data, context) => {
    if (data.sourceUrl && !data.sourceName) {
      context.addIssue({
        code: "custom",
        path: ["sourceName"],
        message: "Name the source when a source URL is supplied.",
      });
    }

    if (
      data.aiAssistanceUsed &&
      data.solutionStatus === "SOLVED_INDEPENDENTLY"
    ) {
      context.addIssue({
        code: "custom",
        path: ["solutionStatus"],
        message: "An AI-assisted entry cannot be marked solved independently.",
      });
    }

    if (data.status !== "PUBLISHED") return;

    if (!data.excerpt) {
      context.addIssue({
        code: "custom",
        path: ["excerpt"],
        message: "Excerpt is required to publish.",
      });
    }

    if (!data.problemMarkdown) {
      context.addIssue({
        code: "custom",
        path: ["problemMarkdown"],
        message: "Problem Markdown is required to publish.",
      });
    }

    if (
      ["SOLVED_INDEPENDENTLY", "SOLVED_WITH_ASSISTANCE"].includes(
        data.solutionStatus,
      ) &&
      !data.solutionMarkdown
    ) {
      context.addIssue({
        code: "custom",
        path: ["solutionMarkdown"],
        message: "A solved entry needs a solution.",
      });
    }

    if (data.aiAssistanceUsed && !data.aiRoleSummary) {
      context.addIssue({
        code: "custom",
        path: ["aiRoleSummary"],
        message: "Describe the role of AI before publishing.",
      });
    }

    if (
      data.solutionStatus === "REVIEWED_EXISTING_SOLUTION" &&
      !data.officialAnswerMarkdown &&
      !data.approachMarkdown &&
      !data.solutionMarkdown
    ) {
      context.addIssue({
        code: "custom",
        path: ["officialAnswerMarkdown"],
        message: "Explain what was reviewed before publishing.",
      });
    }
  });

export const journalIdentitySchema = z.object({
  id: z.string().uuid(),
  version: z.coerce.number().int().min(0),
});

export type JournalFormValues = z.infer<typeof journalFormSchema>;
