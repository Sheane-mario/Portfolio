import { z } from "zod";

export const MAX_IMAGE_SIZE_MB = 5;
export const MAX_IMAGE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;
export const MAX_IMAGE_SIZE_LABEL = `${MAX_IMAGE_SIZE_MB} MB`;
export const UPLOADTHING_MAX_IMAGE_SIZE = `${MAX_IMAGE_SIZE_MB}MB` as const;
export const IMAGE_SIZE_ERROR_MESSAGE = `Images must be ${MAX_IMAGE_SIZE_LABEL} or smaller.`;
export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export function validateImageSelection(file: { type: string; size: number }) {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type as never)) {
    return "Choose a JPEG, PNG, or WebP image.";
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return IMAGE_SIZE_ERROR_MESSAGE;
  }
  return null;
}

export const mediaTargets = [
  "PROFILE",
  "PROJECT",
  "CERTIFICATION",
  "BLOG",
  "BOOK",
] as const;

export const uploadImageInputSchema = z
  .object({
    target: z.enum(mediaTargets),
    recordId: z.string().uuid().nullable(),
    altText: z
      .string()
      .trim()
      .min(1, "Alternative text is required.")
      .max(500),
  })
  .superRefine((value, context) => {
    if (value.target !== "PROFILE" && !value.recordId) {
      context.addIssue({
        code: "custom",
        path: ["recordId"],
        message: "Save this record before uploading an image.",
      });
    }
  });

export type MediaTarget = (typeof mediaTargets)[number];
export type UploadImageInput = z.infer<typeof uploadImageInputSchema>;
