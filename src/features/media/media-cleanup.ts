import { UTApi } from "uploadthing/server";

import type { Prisma } from "@/generated/prisma/client";
import { getServerEnvironment } from "@/lib/env";

export async function deleteMediaAssetIfUnreferenced(
  transaction: Prisma.TransactionClient,
  mediaAssetId: string | null | undefined,
) {
  if (!mediaAssetId) return null;

  const asset = await transaction.mediaAsset.findUnique({
    where: { id: mediaAssetId },
    select: {
      storageKey: true,
      profileImageFor: { select: { id: true } },
      projectCoverFor: { select: { id: true } },
      certificationImageFor: { select: { id: true } },
      blogCoverFor: { select: { id: true } },
      currentBookCoverFor: { select: { id: true } },
    },
  });

  if (!asset) return null;

  const isReferenced = [
    asset.profileImageFor,
    asset.projectCoverFor,
    asset.certificationImageFor,
    asset.blogCoverFor,
    asset.currentBookCoverFor,
  ].some(Boolean);

  if (isReferenced) return null;

  await transaction.mediaAsset.delete({ where: { id: mediaAssetId } });
  return asset.storageKey;
}

export async function deleteRemoteMediaFile(
  storageKey: string | null | undefined,
) {
  if (!storageKey) return;

  try {
    await new UTApi({
      token: getServerEnvironment().UPLOADTHING_TOKEN,
    }).deleteFiles(storageKey);
  } catch (error) {
    console.error(
      `UploadThing cleanup failed for media key "${storageKey}".`,
      error,
    );
  }
}
