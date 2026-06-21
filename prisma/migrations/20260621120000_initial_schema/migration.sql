-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "PublishStatus" AS ENUM ('DRAFT', 'PUBLISHED');

-- CreateEnum
CREATE TYPE "SocialLinkProvider" AS ENUM ('GITHUB', 'WHATSAPP', 'EMAIL', 'TELEGRAM', 'DISCORD', 'LINKEDIN', 'FACEBOOK', 'INSTAGRAM', 'X', 'GOOGLE_SCHOLAR', 'RESEARCH_GATE', 'UPWORK', 'CUSTOM');

-- CreateEnum
CREATE TYPE "SocialLinkGroup" AS ENUM ('PROFESSIONAL', 'RESEARCH', 'CONTACT', 'SOCIAL', 'FREELANCE', 'OTHER');

-- CreateEnum
CREATE TYPE "CompetitiveProgrammingProvider" AS ENUM ('CODEFORCES', 'ATCODER', 'REPOVIVE', 'LEETCODE');

-- CreateEnum
CREATE TYPE "MathSolutionStatus" AS ENUM ('UNSOLVED', 'IN_PROGRESS', 'SOLVED_INDEPENDENTLY', 'SOLVED_WITH_ASSISTANCE', 'REVIEWED_EXISTING_SOLUTION');

-- CreateEnum
CREATE TYPE "AnswerAvailability" AS ENUM ('UNKNOWN', 'NOT_AVAILABLE', 'AVAILABLE');

-- CreateEnum
CREATE TYPE "MediaKind" AS ENUM ('IMAGE');

-- CreateEnum
CREATE TYPE "ImageFormat" AS ENUM ('JPEG', 'PNG', 'WEBP');

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "name" VARCHAR(160),
    "email" VARCHAR(320),
    "emailVerified" TIMESTAMPTZ(3),
    "image" VARCHAR(2048),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Account" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "type" VARCHAR(64) NOT NULL,
    "provider" VARCHAR(120) NOT NULL,
    "providerAccountId" VARCHAR(255) NOT NULL,
    "refresh_token" TEXT,
    "access_token" TEXT,
    "expires_at" INTEGER,
    "token_type" VARCHAR(64),
    "scope" TEXT,
    "id_token" TEXT,
    "session_state" VARCHAR(255),

    CONSTRAINT "Account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" UUID NOT NULL,
    "sessionToken" VARCHAR(255) NOT NULL,
    "userId" UUID NOT NULL,
    "expires" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VerificationToken" (
    "identifier" VARCHAR(320) NOT NULL,
    "token" VARCHAR(255) NOT NULL,
    "expires" TIMESTAMPTZ(3) NOT NULL
);

-- CreateTable
CREATE TABLE "Profile" (
    "id" UUID NOT NULL,
    "key" VARCHAR(64) NOT NULL DEFAULT 'default',
    "fullName" VARCHAR(160) NOT NULL,
    "professionalHeadline" VARCHAR(160) NOT NULL,
    "shortBio" TEXT NOT NULL,
    "location" VARCHAR(160),
    "passionRole" VARCHAR(160),
    "availabilityText" VARCHAR(500),
    "aboutIntroMarkdown" TEXT NOT NULL,
    "mainInterests" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "hobbies" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "projectsIntro" TEXT,
    "readingIntro" TEXT,
    "mathJournalIntro" TEXT,
    "certificationsIntro" TEXT,
    "blogIntro" TEXT,
    "profileImageUrl" VARCHAR(2048),
    "profileImageId" UUID,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Profile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Education" (
    "id" UUID NOT NULL,
    "institution" VARCHAR(160) NOT NULL,
    "qualification" VARCHAR(160) NOT NULL,
    "fieldOfStudy" VARCHAR(160),
    "location" VARCHAR(160),
    "startDate" DATE,
    "endDate" DATE,
    "isCurrent" BOOLEAN NOT NULL DEFAULT false,
    "descriptionMarkdown" TEXT,
    "institutionUrl" VARCHAR(2048),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Education_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SocialLink" (
    "id" UUID NOT NULL,
    "provider" "SocialLinkProvider" NOT NULL,
    "group" "SocialLinkGroup" NOT NULL,
    "label" VARCHAR(120) NOT NULL,
    "handle" VARCHAR(120),
    "url" VARCHAR(2048) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "SocialLink_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CompetitiveProgrammingProfile" (
    "id" UUID NOT NULL,
    "provider" "CompetitiveProgrammingProvider" NOT NULL,
    "label" VARCHAR(120) NOT NULL,
    "handle" VARCHAR(120),
    "url" VARCHAR(2048) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "CompetitiveProgrammingProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Project" (
    "id" UUID NOT NULL,
    "title" VARCHAR(160) NOT NULL,
    "slug" VARCHAR(120) NOT NULL,
    "summary" VARCHAR(500),
    "descriptionMarkdown" TEXT,
    "repositoryUrl" VARCHAR(2048),
    "demoUrl" VARCHAR(2048),
    "technologies" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "coverImageId" UUID,
    "status" "PublishStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAt" TIMESTAMPTZ(3),
    "seoTitle" VARCHAR(70),
    "seoDescription" VARCHAR(200),
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Category" (
    "id" UUID NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "nameKey" VARCHAR(160) NOT NULL,
    "slug" VARCHAR(120) NOT NULL,
    "description" TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectCategory" (
    "projectId" UUID NOT NULL,
    "categoryId" UUID NOT NULL,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProjectCategory_pkey" PRIMARY KEY ("projectId","categoryId")
);

-- CreateTable
CREATE TABLE "CurrentBook" (
    "id" UUID NOT NULL,
    "title" VARCHAR(160) NOT NULL,
    "author" VARCHAR(160) NOT NULL,
    "currentSection" VARCHAR(500),
    "learningContext" TEXT,
    "referenceUrl" VARCHAR(2048),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "CurrentBook_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MathProblemEntry" (
    "id" UUID NOT NULL,
    "title" VARCHAR(160) NOT NULL,
    "slug" VARCHAR(120) NOT NULL,
    "excerpt" VARCHAR(500),
    "sourceName" VARCHAR(160),
    "sourceUrl" VARCHAR(2048),
    "problemMarkdown" TEXT,
    "approachMarkdown" TEXT,
    "challengesMarkdown" TEXT,
    "solutionMarkdown" TEXT,
    "solutionStatus" "MathSolutionStatus" NOT NULL DEFAULT 'UNSOLVED',
    "answerAvailability" "AnswerAvailability" NOT NULL DEFAULT 'UNKNOWN',
    "referenceAnswerMarkdown" TEXT,
    "aiAssistanceUsed" BOOLEAN NOT NULL DEFAULT false,
    "aiToolName" VARCHAR(160),
    "aiRoleSummary" TEXT,
    "aiApproachMarkdown" TEXT,
    "eleganceAssessmentMarkdown" TEXT,
    "alternativePerspectiveMarkdown" TEXT,
    "comparativeAssessmentMarkdown" TEXT,
    "conclusionMarkdown" TEXT,
    "topics" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "status" "PublishStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAt" TIMESTAMPTZ(3),
    "seoTitle" VARCHAR(70),
    "seoDescription" VARCHAR(200),
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "MathProblemEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Certification" (
    "id" UUID NOT NULL,
    "title" VARCHAR(160) NOT NULL,
    "issuer" VARCHAR(160) NOT NULL,
    "issueDate" DATE,
    "credentialId" VARCHAR(255),
    "verificationUrl" VARCHAR(2048),
    "contextMarkdown" TEXT,
    "imageId" UUID,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "status" "PublishStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAt" TIMESTAMPTZ(3),
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Certification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BlogPost" (
    "id" UUID NOT NULL,
    "title" VARCHAR(160) NOT NULL,
    "slug" VARCHAR(120) NOT NULL,
    "excerpt" VARCHAR(500),
    "bodyMarkdown" TEXT,
    "coverImageId" UUID,
    "status" "PublishStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAt" TIMESTAMPTZ(3),
    "seoTitle" VARCHAR(70),
    "seoDescription" VARCHAR(200),
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "BlogPost_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MediaAsset" (
    "id" UUID NOT NULL,
    "kind" "MediaKind" NOT NULL DEFAULT 'IMAGE',
    "format" "ImageFormat" NOT NULL,
    "mimeType" VARCHAR(100) NOT NULL,
    "byteLength" INTEGER NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "checksumSha256" CHAR(64) NOT NULL,
    "originalFilename" VARCHAR(255),
    "altText" VARCHAR(500) NOT NULL,
    "binaryData" BYTEA NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "MediaAsset_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "Account_userId_idx" ON "Account"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Account_provider_providerAccountId_key" ON "Account"("provider", "providerAccountId");

-- CreateIndex
CREATE UNIQUE INDEX "Session_sessionToken_key" ON "Session"("sessionToken");

-- CreateIndex
CREATE INDEX "Session_userId_idx" ON "Session"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "VerificationToken_token_key" ON "VerificationToken"("token");

-- CreateIndex
CREATE UNIQUE INDEX "VerificationToken_identifier_token_key" ON "VerificationToken"("identifier", "token");

-- CreateIndex
CREATE UNIQUE INDEX "Profile_key_key" ON "Profile"("key");

-- CreateIndex
CREATE UNIQUE INDEX "Profile_profileImageId_key" ON "Profile"("profileImageId");

-- CreateIndex
CREATE INDEX "Education_isActive_displayOrder_idx" ON "Education"("isActive", "displayOrder");

-- CreateIndex
CREATE INDEX "SocialLink_isActive_group_displayOrder_idx" ON "SocialLink"("isActive", "group", "displayOrder");

-- CreateIndex
CREATE UNIQUE INDEX "SocialLink_provider_url_key" ON "SocialLink"("provider", "url");

-- CreateIndex
CREATE INDEX "CompetitiveProgrammingProfile_isActive_displayOrder_idx" ON "CompetitiveProgrammingProfile"("isActive", "displayOrder");

-- CreateIndex
CREATE UNIQUE INDEX "CompetitiveProgrammingProfile_provider_url_key" ON "CompetitiveProgrammingProfile"("provider", "url");

-- CreateIndex
CREATE UNIQUE INDEX "Project_slug_key" ON "Project"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Project_coverImageId_key" ON "Project"("coverImageId");

-- CreateIndex
CREATE INDEX "Project_status_publishedAt_idx" ON "Project"("status", "publishedAt" DESC);

-- CreateIndex
CREATE INDEX "Project_status_isFeatured_displayOrder_idx" ON "Project"("status", "isFeatured", "displayOrder");

-- CreateIndex
CREATE UNIQUE INDEX "Category_nameKey_key" ON "Category"("nameKey");

-- CreateIndex
CREATE UNIQUE INDEX "Category_slug_key" ON "Category"("slug");

-- CreateIndex
CREATE INDEX "Category_isActive_displayOrder_idx" ON "Category"("isActive", "displayOrder");

-- CreateIndex
CREATE INDEX "ProjectCategory_categoryId_idx" ON "ProjectCategory"("categoryId");

-- CreateIndex
CREATE INDEX "CurrentBook_isActive_displayOrder_idx" ON "CurrentBook"("isActive", "displayOrder");

-- CreateIndex
CREATE UNIQUE INDEX "MathProblemEntry_slug_key" ON "MathProblemEntry"("slug");

-- CreateIndex
CREATE INDEX "MathProblemEntry_status_publishedAt_idx" ON "MathProblemEntry"("status", "publishedAt" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "Certification_imageId_key" ON "Certification"("imageId");

-- CreateIndex
CREATE INDEX "Certification_status_publishedAt_idx" ON "Certification"("status", "publishedAt" DESC);

-- CreateIndex
CREATE INDEX "Certification_status_displayOrder_idx" ON "Certification"("status", "displayOrder");

-- CreateIndex
CREATE UNIQUE INDEX "BlogPost_slug_key" ON "BlogPost"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "BlogPost_coverImageId_key" ON "BlogPost"("coverImageId");

-- CreateIndex
CREATE INDEX "BlogPost_status_publishedAt_idx" ON "BlogPost"("status", "publishedAt" DESC);

-- CreateIndex
CREATE INDEX "MediaAsset_checksumSha256_idx" ON "MediaAsset"("checksumSha256");

-- AddForeignKey
ALTER TABLE "Account" ADD CONSTRAINT "Account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Profile" ADD CONSTRAINT "Profile_profileImageId_fkey" FOREIGN KEY ("profileImageId") REFERENCES "MediaAsset"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_coverImageId_fkey" FOREIGN KEY ("coverImageId") REFERENCES "MediaAsset"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectCategory" ADD CONSTRAINT "ProjectCategory_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectCategory" ADD CONSTRAINT "ProjectCategory_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Certification" ADD CONSTRAINT "Certification_imageId_fkey" FOREIGN KEY ("imageId") REFERENCES "MediaAsset"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BlogPost" ADD CONSTRAINT "BlogPost_coverImageId_fkey" FOREIGN KEY ("coverImageId") REFERENCES "MediaAsset"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
