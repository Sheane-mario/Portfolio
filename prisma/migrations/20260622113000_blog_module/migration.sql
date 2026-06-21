CREATE TYPE "BlogStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

ALTER TABLE "BlogPost"
  ALTER COLUMN "status" DROP DEFAULT,
  ALTER COLUMN "status" TYPE "BlogStatus"
    USING ("status"::text::"BlogStatus"),
  ALTER COLUMN "status" SET DEFAULT 'DRAFT',
  ADD COLUMN "coverImageUrl" VARCHAR(2048);
