import { z } from "zod";

const authEnvironmentSchema = z.object({
  ADMIN_EMAIL: z
    .string()
    .trim()
    .pipe(z.email())
    .transform((email) => email.toLowerCase()),
  AUTH_GITHUB_ID: z.string().trim().min(1),
  AUTH_GITHUB_SECRET: z.string().trim().min(1),
  AUTH_SECRET: z.string().min(32),
});

export type AuthEnvironment = z.infer<typeof authEnvironmentSchema>;

export function getAuthEnvironment(
  environment: Record<string, string | undefined> = process.env,
): AuthEnvironment {
  return authEnvironmentSchema.parse(environment);
}
