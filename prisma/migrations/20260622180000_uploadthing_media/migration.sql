ALTER TABLE "CurrentBook"
ADD COLUMN "coverImageId" UUID;

ALTER TABLE "MediaAsset"
ADD COLUMN "hostedUrl" VARCHAR(2048),
ADD COLUMN "storageKey" VARCHAR(255);

CREATE UNIQUE INDEX "CurrentBook_coverImageId_key"
ON "CurrentBook"("coverImageId");

CREATE UNIQUE INDEX "MediaAsset_storageKey_key"
ON "MediaAsset"("storageKey");

ALTER TABLE "CurrentBook"
ADD CONSTRAINT "CurrentBook_coverImageId_fkey"
FOREIGN KEY ("coverImageId") REFERENCES "MediaAsset"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;
