import "server-only";

import { ProjectStatus } from "@/generated/prisma/client";
import { db } from "@/lib/db";

const publicProjectCardSelect = {
  id: true,
  title: true,
  slug: true,
  summary: true,
  coverImageUrl: true,
  technologies: true,
  isFeatured: true,
  publishedAt: true,
  categories: {
    orderBy: [{ displayOrder: "asc" as const }, { categoryId: "asc" as const }],
    select: {
      category: {
        select: { id: true, name: true, slug: true },
      },
    },
  },
};

export function getPublicProjects(categorySlug?: string) {
  return db.project.findMany({
    where: {
      status: ProjectStatus.PUBLISHED,
      ...(categorySlug
        ? {
            categories: {
              some: { category: { slug: categorySlug, isActive: true } },
            },
          }
        : {}),
    },
    orderBy: [
      { isFeatured: "desc" },
      { displayOrder: "asc" },
      { publishedAt: "desc" },
      { id: "asc" },
    ],
    select: publicProjectCardSelect,
  });
}

export function getFeaturedProjects(limit = 3) {
  return db.project.findMany({
    where: { status: ProjectStatus.PUBLISHED, isFeatured: true },
    orderBy: [
      { displayOrder: "asc" },
      { publishedAt: "desc" },
      { id: "asc" },
    ],
    take: limit,
    select: publicProjectCardSelect,
  });
}

export function getPublicProject(slug: string) {
  return db.project.findFirst({
    where: { slug, status: ProjectStatus.PUBLISHED },
    select: {
      ...publicProjectCardSelect,
      descriptionMarkdown: true,
      repositoryUrl: true,
      demoUrl: true,
      seoTitle: true,
      seoDescription: true,
    },
  });
}

export function getPublicProjectCategories() {
  return db.category.findMany({
    where: {
      isActive: true,
      projects: {
        some: { project: { status: ProjectStatus.PUBLISHED } },
      },
    },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true, slug: true },
  });
}

export function getAdminProjects() {
  return db.project.findMany({
    orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
    select: {
      id: true,
      title: true,
      slug: true,
      status: true,
      isFeatured: true,
      publishedAt: true,
      updatedAt: true,
      version: true,
      categories: {
        orderBy: { displayOrder: "asc" },
        select: { category: { select: { id: true, name: true } } },
      },
    },
  });
}

export function getAdminProject(id: string) {
  return db.project.findUnique({
    where: { id },
    include: {
      coverImage: {
        select: { altText: true },
      },
      categories: {
        orderBy: { displayOrder: "asc" },
        select: { categoryId: true },
      },
    },
  });
}

export function getProjectCategories() {
  return db.category.findMany({
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true, slug: true, isActive: true },
  });
}

export function getAdminProjectCategories() {
  return db.category.findMany({
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }, { id: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      displayOrder: true,
      isActive: true,
      version: true,
      _count: {
        select: { projects: true },
      },
    },
  });
}

export type AdminProjectCategory = Awaited<
  ReturnType<typeof getAdminProjectCategories>
>[number];

export type PublicProjectCard = Awaited<
  ReturnType<typeof getPublicProjects>
>[number];
