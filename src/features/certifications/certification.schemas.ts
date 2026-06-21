import { z } from "zod";

export const certificationStatuses = ["DRAFT", "PUBLISHED"] as const;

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

const optionalDate = z
  .string()
  .trim()
  .refine((value) => {
    if (!value) return true;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return (
      !Number.isNaN(parsed.getTime()) &&
      parsed.toISOString().slice(0, 10) === value
    );
  }, "Enter a valid issued date.")
  .transform((value) =>
    value ? new Date(`${value}T00:00:00.000Z`) : null,
  );

export const certificationFormSchema = z
  .object({
    id: z.string().uuid().optional(),
    title: z.string().trim().min(1, "Title is required.").max(160),
    issuer: z.string().trim().min(1, "Issuer is required.").max(160),
    issueDate: optionalDate,
    credentialId: optionalText(255),
    credentialUrl: optionalHttpsUrl,
    certificateImageUrl: optionalHttpsUrl,
    imageAltText: optionalText(500),
    descriptionMarkdown: optionalText(200_000),
    displayOrder: z.coerce.number().int().min(0).max(100_000),
    status: z.enum(certificationStatuses),
    version: z.coerce.number().int().min(0),
  })
  .superRefine((data, context) => {
    if (data.status !== "PUBLISHED") return;

    if (!data.issueDate) {
      context.addIssue({
        code: "custom",
        path: ["issueDate"],
        message: "Issued date is required to publish.",
      });
    }
    if (!data.descriptionMarkdown) {
      context.addIssue({
        code: "custom",
        path: ["descriptionMarkdown"],
        message: "Markdown description is required to publish.",
      });
    }
    if (!data.certificateImageUrl) {
      context.addIssue({
        code: "custom",
        path: ["certificateImageUrl"],
        message: "Certificate image URL is required to publish.",
      });
    }
    if (!data.imageAltText) {
      context.addIssue({
        code: "custom",
        path: ["imageAltText"],
        message: "Image alt text is required to publish.",
      });
    }
  });

export const certificationIdentitySchema = z.object({
  id: z.string().uuid(),
  version: z.coerce.number().int().min(0),
});

export type CertificationFormValues = z.infer<
  typeof certificationFormSchema
>;
