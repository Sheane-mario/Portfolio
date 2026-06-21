import { z } from "zod";

import {
  cpProviders,
  socialGroups,
  socialProviders,
  type SocialProviderValue,
} from "@/features/links/link-metadata";

const optionalHandle = z
  .string()
  .trim()
  .max(120)
  .transform((value) => value || null);

function isValidSocialUrl(provider: SocialProviderValue, value: string) {
  if (!URL.canParse(value)) return false;
  const protocol = new URL(value).protocol;

  if (provider === "EMAIL") return protocol === "mailto:";
  if (provider === "WHATSAPP") {
    return protocol === "https:" || protocol === "whatsapp:";
  }
  if (provider === "TELEGRAM") {
    return protocol === "https:" || protocol === "tg:";
  }
  if (provider === "CUSTOM") {
    return ["https:", "mailto:"].includes(protocol);
  }

  return protocol === "https:";
}

export const socialLinkFormSchema = z
  .object({
    id: z.string().uuid().optional(),
    provider: z.enum(socialProviders),
    group: z.enum(socialGroups),
    label: z.string().trim().min(1, "Label is required.").max(120),
    handle: optionalHandle,
    url: z.string().trim().min(1, "URL is required.").max(2048),
    isActive: z.boolean(),
    isFeatured: z.boolean(),
    displayOrder: z.coerce.number().int().min(0).max(100_000),
    version: z.coerce.number().int().min(0),
  })
  .superRefine((data, context) => {
    if (!isValidSocialUrl(data.provider, data.url)) {
      context.addIssue({
        code: "custom",
        path: ["url"],
        message:
          data.provider === "EMAIL"
            ? "Email destinations must use mailto:."
            : "Enter a valid destination for this platform.",
      });
    }
  });

export const cpAccountFormSchema = z.object({
  id: z.string().uuid().optional(),
  provider: z.enum(cpProviders),
  label: z.string().trim().min(1, "Label is required.").max(120),
  handle: optionalHandle,
  url: z
    .string()
    .trim()
    .max(2048)
    .refine((value) => {
      if (!URL.canParse(value)) return false;
      return new URL(value).protocol === "https:";
    }, "Enter a valid HTTPS profile URL."),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
  displayOrder: z.coerce.number().int().min(0).max(100_000),
  version: z.coerce.number().int().min(0),
});

export const reorderSchema = z.object({
  id: z.string().uuid(),
  version: z.coerce.number().int().min(1),
  direction: z.enum(["up", "down"]),
});

export type SocialLinkFormValues = z.infer<typeof socialLinkFormSchema>;
export type CpAccountFormValues = z.infer<typeof cpAccountFormSchema>;
