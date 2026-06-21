-- Projects use an independent lifecycle so ARCHIVED does not affect other
-- editorial content types that intentionally remain DRAFT/PUBLISHED only.
CREATE TYPE "ProjectStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

ALTER TABLE "Project"
  ALTER COLUMN "status" DROP DEFAULT,
  ALTER COLUMN "status" TYPE "ProjectStatus"
    USING ("status"::text::"ProjectStatus"),
  ALTER COLUMN "status" SET DEFAULT 'DRAFT',
  ADD COLUMN "coverImageUrl" VARCHAR(2048);
