import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { clearSession, signInWithGitHub } from "@/app/login/actions";
import { isAdminSession, parseCallbackPath } from "@/lib/auth/admin";
import { getAuthEnvironment } from "@/lib/auth/environment";

export const metadata: Metadata = {
  title: "Admin sign in — Portfolio CMS",
  description: "Secure owner sign-in for the portfolio CMS.",
  robots: {
    index: false,
    follow: false,
  },
};

type LoginPageProps = {
  searchParams: Promise<{
    callbackUrl?: string;
    error?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const [{ callbackUrl, error }, session] = await Promise.all([
    searchParams,
    auth(),
  ]);
  const safeCallbackUrl = parseCallbackPath(callbackUrl);
  const { ADMIN_EMAIL } = getAuthEnvironment();
  const isAdmin = isAdminSession(session, ADMIN_EMAIL);

  if (isAdmin) {
    redirect(safeCallbackUrl);
  }

  const hasUnauthorizedSession = Boolean(session?.user);
  const showAccessDenied = error === "AccessDenied" || hasUnauthorizedSession;
  const showAuthenticationError = Boolean(error) && !showAccessDenied;

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-950 px-6 py-16 text-zinc-100">
      <section
        className="w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-950 p-8"
        aria-labelledby="login-title"
      >
        <p className="font-mono text-sm text-emerald-300">ADMIN / SIGN IN</p>
        <h1 id="login-title" className="mt-3 text-3xl font-semibold">
          Portfolio administration
        </h1>
        <p className="mt-4 leading-7 text-zinc-400">
          Continue with the single GitHub account authorized to manage this
          portfolio.
        </p>

        {showAccessDenied ? (
          <p
            className="mt-6 rounded-lg border border-red-900 bg-red-950/40 p-4 text-sm text-red-200"
            role="alert"
          >
            This account is not authorized to administer the site.
          </p>
        ) : null}

        {showAuthenticationError ? (
          <p
            className="mt-6 rounded-lg border border-red-900 bg-red-950/40 p-4 text-sm text-red-200"
            role="alert"
          >
            Sign-in could not be completed. Please try again.
          </p>
        ) : null}

        {hasUnauthorizedSession ? (
          <form action={clearSession} className="mt-6">
            <button
              type="submit"
              className="min-h-11 w-full rounded-lg border border-zinc-700 px-5 py-3 font-medium text-zinc-100 transition-colors hover:bg-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
            >
              Sign out and use another account
            </button>
          </form>
        ) : (
          <form action={signInWithGitHub} className="mt-6">
            <input
              type="hidden"
              name="callbackUrl"
              value={safeCallbackUrl}
            />
            <button
              type="submit"
              className="min-h-11 w-full rounded-lg bg-emerald-300 px-5 py-3 font-semibold text-zinc-950 transition-colors hover:bg-emerald-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
            >
              Continue with GitHub
            </button>
          </form>
        )}

        <Link
          href="/"
          className="mt-6 inline-block text-sm text-zinc-400 underline underline-offset-4 hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
        >
          Return to the public site
        </Link>
      </section>
    </main>
  );
}
