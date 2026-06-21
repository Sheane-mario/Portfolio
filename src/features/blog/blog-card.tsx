import Link from "next/link";

import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardLink,
  CardTitle,
} from "@/components/ui/card";
import { BlogCover } from "@/features/blog/blog-cover";
import type { PublicBlogPostCard } from "@/features/blog/blog.repository";

export function BlogCard({ post }: { post: PublicBlogPostCard }) {
  return (
    <Card className="p-0">
      <BlogCover
        src={post.coverImageUrl}
        alt={`${post.title} cover`}
        className="border-x-0 border-t-0"
      />
      <div className="flex flex-1 flex-col p-6">
        <CardHeader>
          {post.publishedAt ? (
            <time
              dateTime={post.publishedAt.toISOString()}
              className="font-mono text-xs tracking-[0.12em] text-foreground-subtle uppercase"
            >
              {post.publishedAt.toLocaleDateString("en", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </time>
          ) : null}
          <CardTitle>
            <Link
              href={`/blog/${post.slug}`}
              className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              {post.title}
            </Link>
          </CardTitle>
          <CardDescription>
            {post.excerpt ?? "A technical note from the workbench."}
          </CardDescription>
        </CardHeader>
        <CardFooter>
          <CardLink href={`/blog/${post.slug}`}>Read article</CardLink>
        </CardFooter>
      </div>
    </Card>
  );
}
