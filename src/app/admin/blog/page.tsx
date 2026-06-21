import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import { getAdminBlogPosts } from "@/features/blog/blog.repository";
import { requireAdmin } from "@/lib/auth/require-admin";

export const metadata: Metadata = {
  title: "Blog",
};

const statusStyles = {
  DRAFT: "border-zinc-600 text-zinc-300",
  PUBLISHED: "border-emerald-500/50 text-emerald-300",
  ARCHIVED: "border-amber-500/50 text-amber-300",
} as const;

export default async function AdminBlogPage({
  searchParams,
}: {
  searchParams: Promise<{ deleted?: string; error?: string }>;
}) {
  await connection();
  await requireAdmin();
  const [posts, messages] = await Promise.all([
    getAdminBlogPosts(),
    searchParams,
  ]);

  return (
    <section aria-labelledby="blog-admin-title">
      <div className="flex flex-col justify-between gap-5 border-b border-zinc-800 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-sm text-emerald-300">ADMIN / BLOG</p>
          <h1 id="blog-admin-title" className="mt-3 text-4xl font-semibold">
            Blog posts
          </h1>
          <p className="mt-3 max-w-2xl text-zinc-400">
            Draft, publish, archive, edit, and permanently remove technical
            writing.
          </p>
        </div>
        <Link
          href="/admin/blog/new"
          className="inline-flex min-h-11 items-center justify-center rounded-md bg-emerald-300 px-5 py-3 text-sm font-semibold text-zinc-950"
        >
          New blog post
        </Link>
      </div>

      {messages.deleted ? (
        <p className="mt-5 text-sm text-emerald-300" role="status">
          Blog post deleted.
        </p>
      ) : null}
      {messages.error ? (
        <p className="mt-5 text-sm text-red-300" role="alert">
          The post could not be deleted because the editor was stale or the
          request was invalid.
        </p>
      ) : null}

      {posts.length ? (
        <div className="mt-7 overflow-x-auto border border-zinc-800">
          <table className="w-full min-w-[58rem] border-collapse text-left text-sm">
            <thead className="bg-zinc-900 text-zinc-400">
              <tr>
                <th className="px-4 py-3 font-medium">Post</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Published</th>
                <th className="px-4 py-3 font-medium">Updated</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id} className="border-t border-zinc-800">
                  <td className="px-4 py-4">
                    <p className="font-semibold text-zinc-100">{post.title}</p>
                    <p className="mt-1 font-mono text-xs text-zinc-500">
                      /blog/{post.slug}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex border px-2 py-1 font-mono text-xs ${statusStyles[post.status]}`}
                    >
                      {post.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-zinc-400">
                    {post.publishedAt
                      ? post.publishedAt.toLocaleDateString("en", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })
                      : "Not published"}
                  </td>
                  <td className="px-4 py-4 text-zinc-400">
                    {post.updatedAt.toLocaleDateString("en", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex gap-3">
                      <Link
                        href={`/admin/blog/${post.id}/edit`}
                        className="font-semibold text-emerald-300 underline underline-offset-4"
                      >
                        Edit
                      </Link>
                      {post.status === "PUBLISHED" ? (
                        <Link
                          href={`/blog/${post.slug}`}
                          className="text-zinc-300 underline underline-offset-4"
                        >
                          View live
                        </Link>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-7 border border-dashed border-zinc-700 p-10 text-center">
          <h2 className="text-xl font-semibold">No blog posts yet</h2>
          <p className="mt-2 text-zinc-400">
            Create a private draft to begin writing.
          </p>
        </div>
      )}
    </section>
  );
}
