import { z } from "zod";

const booleanEnvironmentValue = z.preprocess((value) => {
  if (typeof value !== "string") return value;

  const normalized = value.trim().toLowerCase();
  if (["1", "true", "yes", "on"].includes(normalized)) return true;
  if (["0", "false", "no", "off"].includes(normalized)) return false;
  return value;
}, z.boolean());

const serverEnvironmentSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    DATABASE_URL: z
      .string()
      .trim()
      .min(1, "DATABASE_URL is required.")
      .refine((value) => {
        try {
          return ["postgres:", "postgresql:"].includes(new URL(value).protocol);
        } catch {
          return false;
        }
      }, "DATABASE_URL must be a valid PostgreSQL connection URL."),
    AUTH_SECRET: z
      .string()
      .min(32, "AUTH_SECRET must contain at least 32 characters."),
    AUTH_GITHUB_ID: z.string().trim().min(1, "AUTH_GITHUB_ID is required."),
    AUTH_GITHUB_SECRET: z
      .string()
      .trim()
      .min(1, "AUTH_GITHUB_SECRET is required."),
    AUTH_TRUST_HOST: booleanEnvironmentValue.default(false),
    ADMIN_EMAIL: z
      .string()
      .trim()
      .pipe(z.email("ADMIN_EMAIL must be a valid email address."))
      .transform((email) => email.toLowerCase()),
    UPLOADS_ENABLED: booleanEnvironmentValue.default(true),
    UPLOADTHING_TOKEN: z.string().trim().min(1).optional(),
    CANONICAL_URL: z.string().trim().url().optional(),
  })
  .superRefine((environment, context) => {
    if (environment.UPLOADS_ENABLED && !environment.UPLOADTHING_TOKEN) {
      context.addIssue({
        code: "custom",
        path: ["UPLOADTHING_TOKEN"],
        message:
          "UPLOADTHING_TOKEN is required when UPLOADS_ENABLED is enabled.",
      });
    }

    if (environment.NODE_ENV === "production" && !environment.CANONICAL_URL) {
      context.addIssue({
        code: "custom",
        path: ["CANONICAL_URL"],
        message: "CANONICAL_URL is required in production.",
      });
    }

    if (environment.CANONICAL_URL) {
      const url = new URL(environment.CANONICAL_URL);
      const isOriginOnly =
        url.pathname === "/" &&
        !url.search &&
        !url.hash &&
        !url.username &&
        !url.password;

      if (!isOriginOnly) {
        context.addIssue({
          code: "custom",
          path: ["CANONICAL_URL"],
          message:
            "CANONICAL_URL must be an origin without a path, query, fragment, or credentials.",
        });
      }

      if (
        environment.NODE_ENV === "production" &&
        url.protocol !== "https:"
      ) {
        context.addIssue({
          code: "custom",
          path: ["CANONICAL_URL"],
          message: "CANONICAL_URL must use HTTPS in production.",
        });
      }
    }
  })
  .transform((environment) => ({
    ...environment,
    CANONICAL_URL: environment.CANONICAL_URL ?? "http://localhost:3000",
  }));

export type ServerEnvironment = z.infer<typeof serverEnvironmentSchema>;

export function parseServerEnvironment(
  environment: Record<string, string | undefined>,
) {
  return serverEnvironmentSchema.parse(environment);
}
