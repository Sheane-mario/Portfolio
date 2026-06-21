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
  .refine(
    (value) => !value || URL.canParse(value) && new URL(value).protocol === "https:",
    "Enter a valid HTTPS URL.",
  )
  .transform((value) => value || null);

export function parseStringList(value: unknown) {
  if (typeof value !== "string") {
    return [];
  }

  const unique = new Map<string, string>();

  for (const item of value.split(/[\n,]/)) {
    const normalized = item.trim();

    if (normalized) {
      const key = normalized.toLocaleLowerCase("en-US");

      if (!unique.has(key)) {
        unique.set(key, normalized);
      }
    }
  }

  return [...unique.values()];
}

export const profileFormSchema = z.object({
  fullName: z.string().trim().min(1, "Display name is required.").max(160),
  professionalHeadline: z
    .string()
    .trim()
    .min(1, "Headline is required.")
    .max(160),
  shortBio: z.string().trim().min(1, "Short bio is required.").max(500),
  location: optionalText(160),
  profileImageUrl: optionalHttpsUrl,
  mainInterests: z.preprocess(parseStringList, z.array(z.string().max(120)).max(20)),
  version: z.coerce.number().int().min(0),
});

export const aboutFormSchema = z.object({
  passionRole: optionalText(160),
  aboutIntroMarkdown: z
    .string()
    .trim()
    .min(1, "Long biography is required.")
    .max(200_000),
  hobbies: z.preprocess(parseStringList, z.array(z.string().max(120)).max(30)),
  version: z.coerce.number().int().min(0),
});

const optionalDate = z
  .string()
  .trim()
  .refine(
    (value) => !value || /^\d{4}-\d{2}-\d{2}$/.test(value),
    "Enter a valid date.",
  )
  .transform((value) => value || null);

export const educationFormSchema = z
  .object({
    id: z.string().uuid().optional(),
    institution: z
      .string()
      .trim()
      .min(1, "Institution is required.")
      .max(160),
    qualification: z
      .string()
      .trim()
      .min(1, "Qualification is required.")
      .max(160),
    fieldOfStudy: optionalText(160),
    location: optionalText(160),
    startDate: optionalDate,
    endDate: optionalDate,
    isCurrent: z.boolean(),
    descriptionMarkdown: optionalText(200_000),
    institutionUrl: optionalHttpsUrl,
    isActive: z.boolean(),
    displayOrder: z.coerce.number().int().min(0).max(100_000),
    version: z.coerce.number().int().min(0),
  })
  .superRefine((data, context) => {
    if (data.isCurrent && data.endDate) {
      context.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "Current education cannot have an end date.",
      });
    }

    if (
      data.startDate &&
      data.endDate &&
      data.endDate.localeCompare(data.startDate) < 0
    ) {
      context.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "End date must be on or after the start date.",
      });
    }
  });

export type ProfileFormValues = z.infer<typeof profileFormSchema>;
export type AboutFormValues = z.infer<typeof aboutFormSchema>;
export type EducationFormValues = z.infer<typeof educationFormSchema>;
