import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { MarkdownRenderer } from "@/components/content/markdown-renderer";
import { SectionContainer } from "@/components/sections/section-container";
import { BlogCover } from "@/features/blog/blog-cover";
import { getPublicBlogPost } from "@/features/blog/blog.repository";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const post = await getPublicBlogPost(slug);

  if (!post) return { title: "Blog post not found" };

  return {
    title: post.seoTitle ?? post.title,
    description: post.seoDescription ?? post.excerpt ?? undefined,
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const post = await getPublicBlogPost(slug);
  if (!post) notFound();

  return (
    <>
      <SectionContainer container="wide" className="pb-10">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-sm font-semibold text-accent-strong underline underline-offset-4"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          All blog posts
        </Link>

        <div className="mt-9 grid gap-9 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.7fr)] lg:items-center">
          <div>
            {post.publishedAt ? (
              <time
                dateTime={post.publishedAt.toISOString()}
                className="font-mono text-xs tracking-[0.14em] text-accent-strong uppercase"
              >
                {post.publishedAt.toLocaleDateString("en", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </time>
            ) : null}
            <h1 className="mt-5 max-w-4xl font-serif text-4xl leading-tight font-semibold text-chalk sm:text-6xl">
              {post.title}
            </h1>
            {post.excerpt ? (
              <p className="mt-6 max-w-3xl text-lg leading-8 text-foreground-muted">
                {post.excerpt}
              </p>
            ) : null}
          </div>
          <BlogCover src={post.coverImageUrl} alt={`${post.title} cover`} />
        </div>
      </SectionContainer>

      <div className="border-y border-border bg-surface-1/35">
        <SectionContainer container="reading">
          <MarkdownRenderer
            content={post.bodyMarkdown ?? "Article content coming soon."}
            className="max-w-none"
          />
        </SectionContainer>
      </div>
    </>
  );
}
