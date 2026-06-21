import { z } from "zod";

export const projectStatuses = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;

const optionalText = (maximum: number) =>
  z
    .string()
    .trim()
    .max(maximum)
    .transform((value) => value || null);

const optionalHttpsUrl = (message = "Enter a valid HTTPS URL.") =>
  z
    .string()
    .trim()
    .max(2048)
    .refine((value) => {
      if (!value) return true;
      if (!URL.canParse(value)) return false;
      return new URL(value).protocol === "https:";
    }, message)
    .transform((value) => value || null);

const optionalGitHubUrl = optionalHttpsUrl(
  "Enter a valid HTTPS GitHub URL.",
).refine(
  (value) =>
    !value ||
    ["github.com", "www.github.com"].includes(new URL(value).hostname),
  "Repository URL must use github.com.",
);

export function slugify(value: string) {
  return value
    .normalize("NFKD")
    .toLocaleLowerCase("en-US")
    .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

export function parseLabelList(value: unknown) {
  if (typeof value !== "string") return [];

  const unique = new Map<string, string>();

  for (const item of value.split(/[\n,]/)) {
    const normalized = item.trim();
    const key = normalized.toLocaleLowerCase("en-US");

    if (normalized && !unique.has(key)) {
      unique.set(key, normalized);
    }
  }

  return [...unique.values()];
}

export const projectFormSchema = z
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
    summary: optionalText(500),
    descriptionMarkdown: optionalText(200_000),
    repositoryUrl: optionalGitHubUrl,
    demoUrl: optionalHttpsUrl(),
    coverImageUrl: optionalHttpsUrl(),
    technologies: z.preprocess(
      parseLabelList,
      z.array(z.string().max(120)).max(40),
    ),
    status: z.enum(projectStatuses),
    isFeatured: z.boolean(),
    displayOrder: z.coerce.number().int().min(0).max(100_000),
    categoryIds: z.array(z.string().uuid()).max(50),
    seoTitle: optionalText(70),
    seoDescription: optionalText(200),
    version: z.coerce.number().int().min(0),
  })
  .superRefine((data, context) => {
    if (data.status !== "PUBLISHED") return;

    if (!data.summary) {
      context.addIssue({
        code: "custom",
        path: ["summary"],
        message: "Summary is required to publish.",
      });
    }

    if (!data.descriptionMarkdown) {
      context.addIssue({
        code: "custom",
        path: ["descriptionMarkdown"],
        message: "Markdown description is required to publish.",
      });
    }

    if (!data.categoryIds.length) {
      context.addIssue({
        code: "custom",
        path: ["categoryIds"],
        message: "Select at least one category to publish.",
      });
    }
  });

export type ProjectFormValues = z.infer<typeof projectFormSchema>;

