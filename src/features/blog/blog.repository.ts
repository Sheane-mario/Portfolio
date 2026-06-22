import "server-only";

import { BlogStatus } from "@/generated/prisma/client";
import { db } from "@/lib/db";

const publicCardSelect = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  coverImageUrl: true,
  publishedAt: true,
};

export function getPublicBlogPosts() {
  return db.blogPost.findMany({
    where: { status: BlogStatus.PUBLISHED },
    orderBy: [{ publishedAt: "desc" }, { id: "asc" }],
    select: publicCardSelect,
  });
}

export function getRecentBlogPosts(limit = 3) {
  return db.blogPost.findMany({
    where: { status: BlogStatus.PUBLISHED },
    orderBy: [{ publishedAt: "desc" }, { id: "asc" }],
    take: limit,
    select: publicCardSelect,
  });
}

export function getPublicBlogPost(slug: string) {
  return db.blogPost.findFirst({
    where: { slug, status: BlogStatus.PUBLISHED },
  });
}

export function getAdminBlogPosts() {
  return db.blogPost.findMany({
    orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
  });
}

export function getAdminBlogPost(id: string) {
  return db.blogPost.findUnique({
    where: { id },
    include: {
      coverImage: {
        select: { altText: true },
      },
    },
  });
}

export type PublicBlogPostCard = Awaited<
  ReturnType<typeof getPublicBlogPosts>
>[number];
