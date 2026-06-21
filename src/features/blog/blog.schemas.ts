import { z } from "zod";

export const blogStatuses = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;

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

const optionalPublishedAt = z
  .string()
  .trim()
  .refine((value) => !value || !Number.isNaN(Date.parse(value)), {
    message: "Enter a valid publication date and time.",
  })
  .transform((value) => (value ? new Date(value) : null));

export function slugifyBlog(value: string) {
  return value
    .normalize("NFKD")
    .toLocaleLowerCase("en-US")
    .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

export const blogFormSchema = z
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
    bodyMarkdown: optionalText(300_000),
    coverImageUrl: optionalHttpsUrl,
    status: z.enum(blogStatuses),
    publishedAt: optionalPublishedAt,
    seoTitle: optionalText(70),
    seoDescription: optionalText(200),
    version: z.coerce.number().int().min(0),
  })
  .superRefine((data, context) => {
    if (data.status !== "PUBLISHED") return;

    if (!data.excerpt) {
      context.addIssue({
        code: "custom",
        path: ["excerpt"],
        message: "Excerpt is required to publish.",
      });
    }
    if (!data.bodyMarkdown) {
      context.addIssue({
        code: "custom",
        path: ["bodyMarkdown"],
        message: "Markdown body is required to publish.",
      });
    }
  });

export const blogIdentitySchema = z.object({
  id: z.string().uuid(),
  version: z.coerce.number().int().min(0),
});

export type BlogFormValues = z.infer<typeof blogFormSchema>;
