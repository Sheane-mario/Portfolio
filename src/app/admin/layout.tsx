import type { Metadata } from "next";
import Link from "next/link";

import { signOutAdmin } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/auth/require-admin";

export const metadata: Metadata = {
  title: {
    default: "Admin — Portfolio CMS",
    template: "%s — Portfolio CMS Admin",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await requireAdmin();

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 bg-black">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-6 py-4">
          <div className="flex min-w-0 items-center gap-6">
            <Link
              href="/admin"
              className="font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
            >
              Portfolio CMS
            </Link>
            <nav aria-label="Admin" className="overflow-x-auto">
              <ul className="flex min-w-max gap-4 text-sm text-zinc-400">
                <li>
                  <Link className="hover:text-white" href="/admin/profile">
                    Profile
                  </Link>
                </li>
                <li>
                  <Link className="hover:text-white" href="/admin/about">
                    About
                  </Link>
                </li>
                <li>
                  <Link className="hover:text-white" href="/admin/projects">
                    Projects
                  </Link>
                </li>
                <li>
                  <Link className="hover:text-white" href="/admin/reading">
                    Reading
                  </Link>
                </li>
                <li>
                  <Link
                    className="hover:text-white"
                    href="/admin/math-journal"
                  >
                    Math journal
                  </Link>
                </li>
                <li>
                  <Link
                    className="hover:text-white"
                    href="/admin/certifications"
                  >
                    Certifications
                  </Link>
                </li>
                <li>
                  <Link className="hover:text-white" href="/admin/blog">
                    Blog
                  </Link>
                </li>
                <li>
                  <Link className="hover:text-white" href="/admin/social-links">
                    Links
                  </Link>
                </li>
                <li>
                  <Link className="hover:text-white" href="/admin/cp-accounts">
                    CP
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-zinc-400 sm:inline">
              {session.user?.email}
            </span>
            <form action={signOutAdmin}>
              <button
                type="submit"
                className="min-h-10 rounded-md border border-zinc-700 px-4 py-2 text-sm font-medium hover:bg-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-10">{children}</main>
    </div>
  );
}
