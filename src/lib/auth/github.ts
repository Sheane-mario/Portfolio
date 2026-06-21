import { z } from "zod";

import { isAdminEmail } from "@/lib/auth/admin";

const githubEmailSchema = z.object({
  email: z.email(),
  primary: z.boolean(),
  verified: z.boolean(),
  visibility: z.enum(["public", "private"]).nullable().optional(),
});

const githubEmailsSchema = z.array(githubEmailSchema);

export async function hasVerifiedGitHubAdminEmail(
  accessToken: string | null | undefined,
  configuredAdminEmail: string,
  fetchImplementation: typeof fetch = fetch,
) {
  if (!accessToken) {
    return false;
  }

  try {
    const response = await fetchImplementation(
      "https://api.github.com/user/emails",
      {
        headers: {
          Accept: "application/vnd.github+json",
          Authorization: `Bearer ${accessToken}`,
          "User-Agent": "portfolio-cms",
          "X-GitHub-Api-Version": "2022-11-28",
        },
        cache: "no-store",
      },
    );

    if (!response.ok) {
      return false;
    }

    const parsedEmails = githubEmailsSchema.safeParse(await response.json());

    if (!parsedEmails.success) {
      return false;
    }

    return parsedEmails.data.some(
      ({ email, verified }) =>
        verified && isAdminEmail(email, configuredAdminEmail),
    );
  } catch {
    return false;
  }
}
