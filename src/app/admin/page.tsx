import Link from "next/link";

export default function AdminPage() {
  return (
    <section aria-labelledby="admin-title">
      <p className="font-mono text-sm text-emerald-300">ADMIN / DASHBOARD</p>
      <h1 id="admin-title" className="mt-3 text-4xl font-semibold">
        Portfolio administration
      </h1>
      <p className="mt-5 max-w-2xl leading-7 text-zinc-400">
        Authentication is active. Manage the public identity and About content
        from the live-editing modules below.
      </p>
      <div className="mt-8 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/admin/profile"
          className="border border-zinc-800 bg-zinc-900 p-5 hover:border-emerald-400/50"
        >
          <h2 className="text-xl font-semibold">Profile</h2>
          <p className="mt-2 text-sm leading-6 text-zinc-400">
            Name, headline, short bio, location, image URL, and interests.
          </p>
        </Link>
        <Link
          href="/admin/about"
          className="border border-zinc-800 bg-zinc-900 p-5 hover:border-emerald-400/50"
        >
          <h2 className="text-xl font-semibold">About</h2>
          <p className="mt-2 text-sm leading-6 text-zinc-400">
            Long biography, passion role, hobbies, and education.
          </p>
        </Link>
        <Link
          href="/admin/projects"
          className="border border-zinc-800 bg-zinc-900 p-5 hover:border-emerald-400/50"
        >
          <h2 className="text-xl font-semibold">Projects</h2>
          <p className="mt-2 text-sm leading-6 text-zinc-400">
            Draft, publish, archive, categorize, feature, and edit case studies.
          </p>
        </Link>
        <Link
          href="/admin/project-categories"
          className="border border-zinc-800 bg-zinc-900 p-5 hover:border-emerald-400/50"
        >
          <h2 className="text-xl font-semibold">Project categories</h2>
          <p className="mt-2 text-sm leading-6 text-zinc-400">
            Create, rename, activate, deactivate, and organize project
            categories.
          </p>
        </Link>
        <Link
          href="/admin/social-links"
          className="border border-zinc-800 bg-zinc-900 p-5 hover:border-emerald-400/50"
        >
          <h2 className="text-xl font-semibold">Social links</h2>
          <p className="mt-2 text-sm leading-6 text-zinc-400">
            Connect, deactivate, reorder, and remove contact destinations.
          </p>
        </Link>
        <Link
          href="/admin/reading"
          className="border border-zinc-800 bg-zinc-900 p-5 hover:border-emerald-400/50"
        >
          <h2 className="text-xl font-semibold">Current reading</h2>
          <p className="mt-2 text-sm leading-6 text-zinc-400">
            Add, update, connect, disconnect, order, and delete current books.
          </p>
        </Link>
        <Link
          href="/admin/math-journal"
          className="border border-zinc-800 bg-zinc-900 p-5 hover:border-emerald-400/50"
        >
          <h2 className="text-xl font-semibold">Math journal</h2>
          <p className="mt-2 text-sm leading-6 text-zinc-400">
            Draft and publish Markdown and LaTeX problem-solving entries.
          </p>
        </Link>
        <Link
          href="/admin/certifications"
          className="border border-zinc-800 bg-zinc-900 p-5 hover:border-emerald-400/50"
        >
          <h2 className="text-xl font-semibold">Certifications</h2>
          <p className="mt-2 text-sm leading-6 text-zinc-400">
            Create, publish, hide, order, and remove credentials.
          </p>
        </Link>
        <Link
          href="/admin/blog"
          className="border border-zinc-800 bg-zinc-900 p-5 hover:border-emerald-400/50"
        >
          <h2 className="text-xl font-semibold">Blog</h2>
          <p className="mt-2 text-sm leading-6 text-zinc-400">
            Draft, publish, archive, and edit long-form technical writing.
          </p>
        </Link>
        <Link
          href="/admin/cp-accounts"
          className="border border-zinc-800 bg-zinc-900 p-5 hover:border-emerald-400/50"
        >
          <h2 className="text-xl font-semibold">CP accounts</h2>
          <p className="mt-2 text-sm leading-6 text-zinc-400">
            Manage competitive-programming profile links and their order.
          </p>
        </Link>
      </div>
    </section>
  );
}
