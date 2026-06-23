-- Preserve legacy database copies while allowing new UploadThing-backed
-- media records to store metadata only.
ALTER TABLE "MediaAsset"
ALTER COLUMN "binaryData" DROP NOT NULL;
