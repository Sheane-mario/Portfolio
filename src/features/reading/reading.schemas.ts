import { z } from "zod";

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

export const readingFormSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(1, "Title is required.").max(160),
  author: z.string().trim().min(1, "Author is required.").max(160),
  currentSection: optionalText(500),
  descriptionMarkdown: optionalText(200_000),
  learningContext: optionalText(200_000),
  referenceUrl: optionalHttpsUrl,
  coverImageUrl: optionalHttpsUrl,
  isActive: z.boolean(),
  displayOrder: z.coerce.number().int().min(0).max(100_000),
  version: z.coerce.number().int().min(0),
});

export const readingIdentitySchema = readingFormSchema.pick({
  id: true,
  version: true,
});

export const readingVisibilitySchema = readingIdentitySchema.extend({
  isActive: z.boolean(),
});

export type ReadingFormValues = z.infer<typeof readingFormSchema>;
