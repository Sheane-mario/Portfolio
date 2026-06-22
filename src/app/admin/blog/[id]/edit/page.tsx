import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { z } from "zod";

import { BlogForm, type BlogEditorValue } from "@/features/blog/blog-form";
import { getAdminBlogPost } from "@/features/blog/blog.repository";
import { DeleteBlogPostForm } from "@/features/blog/delete-blog-post-form";
import { requireAdmin } from "@/lib/auth/require-admin";

export const metadata: Metadata = {
  title: "Edit blog post",
};

export default async function EditBlogPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  await connection();
  await requireAdmin();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();

  const [post, messages] = await Promise.all([
    getAdminBlogPost(id),
    searchParams,
  ]);
  if (!post) notFound();

  const editorValue: BlogEditorValue = {
    id: post.id,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    bodyMarkdown: post.bodyMarkdown,
    coverImageUrl: post.coverImageUrl,
    coverImageAltText: post.coverImage?.altText ?? "",
    status: post.status,
    publishedAt: post.publishedAt,
    seoTitle: post.seoTitle,
    seoDescription: post.seoDescription,
    version: post.version,
  };

  return (
    <section aria-labelledby="edit-blog-post-title">
      <div className="flex flex-col justify-between gap-5 border-b border-zinc-800 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-sm text-emerald-300">
            ADMIN / BLOG / EDIT
          </p>
          <h1 id="edit-blog-post-title" className="mt-3 text-4xl font-semibold">
            {post.title}
          </h1>
          <p className="mt-3 text-zinc-400">
            Status: {post.status.toLocaleLowerCase("en-US")}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {post.status === "PUBLISHED" ? (
            <Link
              href={`/blog/${post.slug}`}
              className="inline-flex min-h-10 items-center rounded-md border border-zinc-700 px-4 py-2 text-sm font-semibold"
            >
              View live
            </Link>
          ) : null}
          <DeleteBlogPostForm
            id={post.id}
            version={post.version}
            title={post.title}
          />
        </div>
      </div>

      {messages.created ? (
        <p className="mt-5 text-sm text-emerald-300" role="status">
          Blog post created. Continue editing below.
        </p>
      ) : null}

      <div className="mt-9">
        <BlogForm post={editorValue} />
      </div>
    </section>
  );
}
