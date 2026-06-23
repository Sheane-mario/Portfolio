import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";

import {
  AnswerAvailability,
  BlogStatus,
  CompetitiveProgrammingProvider,
  MathSolutionStatus,
  PrismaClient,
  ProjectStatus,
  PublishStatus,
  SocialLinkGroup,
  SocialLinkProvider,
} from "../src/generated/prisma/client";

if (process.env.NODE_ENV === "production") {
  throw new Error(
    "Development seed cannot run in production. It contains placeholder fixtures that may overwrite existing portfolio content.",
  );
}

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required to seed the database.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

const ids = {
  profile: "00000000-0000-4000-8000-000000000001",
  currentBook: "00000000-0000-4000-8000-000000000002",
  certification: "00000000-0000-4000-8000-000000000003",
  education: "00000000-0000-4000-8000-000000000004",
} as const;

const categoryData = [
  { name: "Research", slug: "research", displayOrder: 0 },
  {
    name: "Software Engineering",
    slug: "software-engineering",
    displayOrder: 1,
  },
  { name: "AI/ML", slug: "ai-ml", displayOrder: 2 },
  { name: "Data Science", slug: "data-science", displayOrder: 3 },
  {
    name: "Evolutionary Computation",
    slug: "evolutionary-computation",
    displayOrder: 4,
  },
] as const;

async function main() {
  await prisma.profile.upsert({
    where: { key: "default" },
    update: {
      fullName: "Portfolio Owner",
      professionalHeadline: "Data Science and AI/ML Enthusiast",
      shortBio:
        "A concise placeholder profile ready to be replaced through the CMS.",
      passionRole: "Research-minded software and data practitioner",
      mainInterests: [
        "Data Science",
        "AI/ML",
        "Computer Science",
        "Research",
      ],
      hobbies: ["Recreational mathematics", "Technical reading"],
      aboutIntroMarkdown:
        "## A curious technical practice\n\nThis portfolio documents projects, research interests, technical writing, and ongoing learning.",
    },
    create: {
      id: ids.profile,
      key: "default",
      fullName: "Portfolio Owner",
      professionalHeadline: "Data Science and AI/ML Enthusiast",
      shortBio:
        "A concise placeholder profile ready to be replaced through the CMS.",
      passionRole: "Research-minded software and data practitioner",
      mainInterests: [
        "Data Science",
        "AI/ML",
        "Computer Science",
        "Research",
      ],
      hobbies: ["Recreational mathematics", "Technical reading"],
      aboutIntroMarkdown:
        "## A curious technical practice\n\nThis portfolio documents projects, research interests, technical writing, and ongoing learning.",
      projectsIntro: "Selected technical projects and case studies.",
      readingIntro: "Books and learning resources currently in progress.",
      mathJournalIntro:
        "Recreational mathematical problem solving for curiosity and enjoyment.",
      certificationsIntro: "Selected certifications and learning milestones.",
      blogIntro: "Long-form notes on software, data, AI, and research.",
    },
  });

  await prisma.education.upsert({
    where: { id: ids.education },
    update: {
      institution: "Example University",
      qualification: "Degree or programme",
      fieldOfStudy: "Computer Science",
      isActive: false,
    },
    create: {
      id: ids.education,
      institution: "Example University",
      qualification: "Degree or programme",
      fieldOfStudy: "Computer Science",
      descriptionMarkdown:
        "A private placeholder ready to be replaced through the About editor.",
      isActive: false,
    },
  });

  const categories = await Promise.all(
    categoryData.map((category) =>
      prisma.category.upsert({
        where: { slug: category.slug },
        update: {
          name: category.name,
          nameKey: category.name.toLocaleLowerCase("en-US"),
          displayOrder: category.displayOrder,
          isActive: true,
        },
        create: {
          ...category,
          nameKey: category.name.toLocaleLowerCase("en-US"),
        },
      }),
    ),
  );

  await prisma.socialLink.upsert({
    where: {
      provider_url: {
        provider: SocialLinkProvider.GITHUB,
        url: "https://github.com/example",
      },
    },
    update: {
      label: "GitHub",
      handle: "example",
      group: SocialLinkGroup.PROFESSIONAL,
      isActive: true,
      isFeatured: true,
    },
    create: {
      provider: SocialLinkProvider.GITHUB,
      group: SocialLinkGroup.PROFESSIONAL,
      label: "GitHub",
      handle: "example",
      url: "https://github.com/example",
      isFeatured: true,
    },
  });

  await prisma.competitiveProgrammingProfile.upsert({
    where: {
      provider_url: {
        provider: CompetitiveProgrammingProvider.CODEFORCES,
        url: "https://codeforces.com/profile/example",
      },
    },
    update: {
      label: "Codeforces",
      handle: "example",
      isActive: true,
    },
    create: {
      provider: CompetitiveProgrammingProvider.CODEFORCES,
      label: "Codeforces",
      handle: "example",
      url: "https://codeforces.com/profile/example",
    },
  });

  const project = await prisma.project.upsert({
    where: { slug: "portfolio-cms-foundation" },
    update: {
      title: "Portfolio CMS Foundation",
      summary:
        "A scalable foundation for a database-backed personal portfolio.",
      descriptionMarkdown:
        "## Overview\n\nA Next.js and PostgreSQL foundation for managing portfolio content.",
      technologies: ["Next.js", "TypeScript", "PostgreSQL", "Prisma"],
      isFeatured: true,
      status: ProjectStatus.PUBLISHED,
      publishedAt: new Date("2026-01-15T00:00:00.000Z"),
    },
    create: {
      title: "Portfolio CMS Foundation",
      slug: "portfolio-cms-foundation",
      summary:
        "A scalable foundation for a database-backed personal portfolio.",
      descriptionMarkdown:
        "## Overview\n\nA Next.js and PostgreSQL foundation for managing portfolio content.",
      technologies: ["Next.js", "TypeScript", "PostgreSQL", "Prisma"],
      isFeatured: true,
      status: ProjectStatus.PUBLISHED,
      publishedAt: new Date("2026-01-15T00:00:00.000Z"),
    },
  });

  const softwareEngineering = categories.find(
    (category) => category.slug === "software-engineering",
  );

  if (!softwareEngineering) {
    throw new Error("The Software Engineering seed category was not created.");
  }

  await prisma.projectCategory.upsert({
    where: {
      projectId_categoryId: {
        projectId: project.id,
        categoryId: softwareEngineering.id,
      },
    },
    update: { displayOrder: 0 },
    create: {
      projectId: project.id,
      categoryId: softwareEngineering.id,
      displayOrder: 0,
    },
  });

  await prisma.currentBook.upsert({
    where: { id: ids.currentBook },
    update: {
      title: "Designing Data-Intensive Applications",
      author: "Martin Kleppmann",
      currentSection: "Part I",
      descriptionMarkdown:
        "A practical guide to the ideas behind reliable, scalable, and maintainable data systems.",
      learningContext:
        "Reviewing durable data-system design principles for portfolio architecture.",
      isActive: true,
    },
    create: {
      id: ids.currentBook,
      title: "Designing Data-Intensive Applications",
      author: "Martin Kleppmann",
      currentSection: "Part I",
      descriptionMarkdown:
        "A practical guide to the ideas behind reliable, scalable, and maintainable data systems.",
      learningContext:
        "Reviewing durable data-system design principles for portfolio architecture.",
      referenceUrl: "https://dataintensive.net/",
    },
  });

  await prisma.mathProblemEntry.upsert({
    where: { slug: "sum-of-first-n-odd-numbers" },
    update: {
      title: "Why the first n odd numbers sum to n²",
      excerpt: "A geometric and algebraic look at a familiar identity.",
      sourceName: "A familiar arithmetic identity",
      problemMarkdown:
        "Show that $1 + 3 + 5 + \\cdots + (2n - 1) = n^2$.\n\nEquivalently,\n\n$$\n\\sum_{k=1}^{n}(2k-1)=n^2.\n$$",
      approachMarkdown:
        "Build successive square layers, then verify the pattern algebraically.",
      solutionMarkdown:
        "Using the arithmetic-series formula,\n\n$$\n\\frac{n(1 + 2n - 1)}{2}=n^2.\n$$",
      solutionStatus: MathSolutionStatus.SOLVED_INDEPENDENTLY,
      answerAvailability: AnswerAvailability.AVAILABLE,
      referenceAnswerMarkdown:
        "The standard algebraic answer agrees with the geometric square-layer interpretation.",
      aiAssistanceUsed: false,
      alternativePerspectiveMarkdown:
        "The geometric proof makes the identity feel inevitable: each new odd number is the next L-shaped border around a square.",
      conclusionMarkdown:
        "The algebra verifies the identity efficiently, while the picture explains why odd increments naturally produce squares.",
      topics: ["Algebra", "Proof"],
      status: PublishStatus.PUBLISHED,
      publishedAt: new Date("2026-01-20T00:00:00.000Z"),
    },
    create: {
      title: "Why the first n odd numbers sum to n²",
      slug: "sum-of-first-n-odd-numbers",
      excerpt: "A geometric and algebraic look at a familiar identity.",
      sourceName: "A familiar arithmetic identity",
      problemMarkdown:
        "Show that $1 + 3 + 5 + \\cdots + (2n - 1) = n^2$.\n\nEquivalently,\n\n$$\n\\sum_{k=1}^{n}(2k-1)=n^2.\n$$",
      approachMarkdown:
        "Build successive square layers, then verify the pattern algebraically.",
      solutionMarkdown:
        "Using the arithmetic-series formula,\n\n$$\n\\frac{n(1 + 2n - 1)}{2}=n^2.\n$$",
      solutionStatus: MathSolutionStatus.SOLVED_INDEPENDENTLY,
      answerAvailability: AnswerAvailability.AVAILABLE,
      referenceAnswerMarkdown:
        "The standard algebraic answer agrees with the geometric square-layer interpretation.",
      alternativePerspectiveMarkdown:
        "The geometric proof makes the identity feel inevitable: each new odd number is the next L-shaped border around a square.",
      conclusionMarkdown:
        "The algebra verifies the identity efficiently, while the picture explains why odd increments naturally produce squares.",
      topics: ["Algebra", "Proof"],
      status: PublishStatus.PUBLISHED,
      publishedAt: new Date("2026-01-20T00:00:00.000Z"),
    },
  });

  await prisma.certification.upsert({
    where: { id: ids.certification },
    update: {
      title: "Sample Technical Certification",
      issuer: "Example Learning Platform",
      issueDate: new Date("2025-11-15T00:00:00.000Z"),
      verificationUrl: "https://example.com/credentials/sample",
      certificateImageUrl:
        "https://placehold.co/1200x850/111713/d8e2dc?text=Sample+Certificate",
      imageAltText:
        "Sample technical certification issued by Example Learning Platform",
      contextMarkdown:
        "A sample credential demonstrating the public certification card and CMS publishing workflow.",
      displayOrder: 0,
      status: PublishStatus.PUBLISHED,
      publishedAt: new Date("2026-01-22T00:00:00.000Z"),
    },
    create: {
      id: ids.certification,
      title: "Sample Technical Certification",
      issuer: "Example Learning Platform",
      issueDate: new Date("2025-11-15T00:00:00.000Z"),
      verificationUrl: "https://example.com/credentials/sample",
      certificateImageUrl:
        "https://placehold.co/1200x850/111713/d8e2dc?text=Sample+Certificate",
      imageAltText:
        "Sample technical certification issued by Example Learning Platform",
      contextMarkdown:
        "A sample credential demonstrating the public certification card and CMS publishing workflow.",
      status: PublishStatus.PUBLISHED,
      publishedAt: new Date("2026-01-22T00:00:00.000Z"),
    },
  });

  await prisma.blogPost.upsert({
    where: { slug: "building-a-maintainable-portfolio" },
    update: {
      title: "Building a Maintainable Portfolio",
      excerpt:
        "Why a portfolio benefits from explicit content models and publishing rules.",
      bodyMarkdown:
        "## Start with durable boundaries\n\nA maintainable portfolio separates public content, editorial state, and media access.\n\n> Good boundaries make later features easier to reason about.\n\n```ts\nconst publicPost = status === \"PUBLISHED\";\n```",
      coverImageUrl:
        "https://placehold.co/1200x675/111713/d8e2dc?text=Maintainable+Portfolio",
      seoTitle: "Building a Maintainable Portfolio CMS",
      seoDescription:
        "Why explicit content models and publishing rules make a technical portfolio easier to maintain.",
      status: BlogStatus.PUBLISHED,
      publishedAt: new Date("2026-01-25T00:00:00.000Z"),
    },
    create: {
      title: "Building a Maintainable Portfolio",
      slug: "building-a-maintainable-portfolio",
      excerpt:
        "Why a portfolio benefits from explicit content models and publishing rules.",
      bodyMarkdown:
        "## Start with durable boundaries\n\nA maintainable portfolio separates public content, editorial state, and media access.\n\n> Good boundaries make later features easier to reason about.\n\n```ts\nconst publicPost = status === \"PUBLISHED\";\n```",
      coverImageUrl:
        "https://placehold.co/1200x675/111713/d8e2dc?text=Maintainable+Portfolio",
      seoTitle: "Building a Maintainable Portfolio CMS",
      seoDescription:
        "Why explicit content models and publishing rules make a technical portfolio easier to maintain.",
      status: BlogStatus.PUBLISHED,
      publishedAt: new Date("2026-01-25T00:00:00.000Z"),
    },
  });

  console.info("Seed completed with profile, categories, and sample content.");
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
