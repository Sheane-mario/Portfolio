import type { Metadata } from "next";
import { connection } from "next/server";

import {
  BlogForm,
  type BlogEditorValue,
} from "@/features/blog/blog-form";
import { requireAdmin } from "@/lib/auth/require-admin";

export const metadata: Metadata = {
  title: "New blog post",
};

const newPost: BlogEditorValue = {
  title: "",
  slug: "",
  excerpt: null,
  bodyMarkdown: null,
  coverImageUrl: null,
  coverImageAltText: "",
  status: "DRAFT",
  publishedAt: null,
  seoTitle: null,
  seoDescription: null,
  version: 0,
};

export default async function NewBlogPostPage() {
  await connection();
  await requireAdmin();

  return (
    <section aria-labelledby="new-blog-post-title">
      <p className="font-mono text-sm text-emerald-300">
        ADMIN / BLOG / NEW
      </p>
      <h1 id="new-blog-post-title" className="mt-3 text-4xl font-semibold">
        New blog post
      </h1>
      <p className="mt-4 mb-9 max-w-3xl leading-7 text-zinc-400">
        Start privately, edit with a live Markdown preview, and publish when
        the article, excerpt, and metadata are ready.
      </p>
      <BlogForm post={newPost} />
    </section>
  );
}
