import { z } from "zod";

import { slugify } from "@/features/projects/project.schemas";

const optionalText = (maximum: number) =>
  z
    .string()
    .trim()
    .max(maximum)
    .transform((value) => value || null);

export function normalizeCategoryNameKey(name: string) {
  return name.trim().toLocaleLowerCase("en-US");
}

export { slugify };

export const categoryFormSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, "Category name is required.").max(160),
  slug: z
    .string()
    .trim()
    .min(1, "Slug is required.")
    .max(120)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers, and single hyphens.",
    ),
  description: optionalText(2_000),
  displayOrder: z.coerce.number().int().min(0).max(100_000),
  isActive: z.boolean(),
  version: z.coerce.number().int().min(0),
});

export const categoryDeleteSchema = z.object({
  id: z.string().uuid(),
  version: z.coerce.number().int().min(1),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;
