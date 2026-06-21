import type { Metadata } from "next";
import { connection } from "next/server";

import { SectionContainer } from "@/components/sections/section-container";
import { EmptyState } from "@/components/ui/empty-state";
import { BlogCard } from "@/features/blog/blog-card";
import { getPublicBlogPosts } from "@/features/blog/blog.repository";
import { getProfile } from "@/features/profile/profile.repository";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Technical writing about software, data, AI, research, and lessons learned while building.",
};

export default async function BlogPage() {
  await connection();
  const [posts, profile] = await Promise.all([
    getPublicBlogPosts(),
    getProfile(),
  ]);

  return (
    <SectionContainer
      container="wide"
      eyebrow="BLOG / INDEX"
      title="Notes from the workbench"
      description={
        profile?.blogIntro ??
        "Technical writing about software, data, AI, and research."
      }
    >
      {posts.length ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {posts.map((post) => (
            <BlogCard key={post.id} post={post} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No posts published yet"
          description="Published technical articles will appear here."
        />
      )}
    </SectionContainer>
  );
}
