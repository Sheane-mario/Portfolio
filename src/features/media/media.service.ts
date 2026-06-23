import "server-only";

import { createHash } from "node:crypto";

import { revalidatePath } from "next/cache";
import sharp, { type Metadata } from "sharp";
import { UTApi, UploadThingError } from "uploadthing/server";

import { ImageFormat } from "@/generated/prisma/client";
import {
  IMAGE_SIZE_ERROR_MESSAGE,
  MAX_IMAGE_BYTES,
  type UploadImageInput,
} from "@/features/media/media.schemas";
import { PROFILE_KEY } from "@/features/profile/profile.repository";
import { db } from "@/lib/db";
import { getServerEnvironment } from "@/lib/env";

const MIN_IMAGE_DIMENSION = 64;
const MAX_IMAGE_DIMENSION = 8_000;

const formatDetails = {
  jpeg: { format: ImageFormat.JPEG, mimeType: "image/jpeg" },
  png: { format: ImageFormat.PNG, mimeType: "image/png" },
  webp: { format: ImageFormat.WEBP, mimeType: "image/webp" },
} as const;

function safeFilename(filename: string) {
  return filename
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .replace(/[\\/]/g, "_")
    .trim()
    .slice(0, 255);
}

async function inspectImage(buffer: Buffer, declaredMimeType: string) {
  if (buffer.byteLength > MAX_IMAGE_BYTES) {
    throw new UploadThingError({
      code: "BAD_REQUEST",
      message: IMAGE_SIZE_ERROR_MESSAGE,
    });
  }

  let metadata: Metadata;
  try {
    metadata = await sharp(buffer, {
      animated: true,
      limitInputPixels: MAX_IMAGE_DIMENSION * MAX_IMAGE_DIMENSION,
    }).metadata();
  } catch (cause) {
    throw new UploadThingError({
      code: "BAD_REQUEST",
      message: "The uploaded file is not a valid image.",
      cause,
    });
  }

  const details =
    metadata.format && metadata.format in formatDetails
      ? formatDetails[metadata.format as keyof typeof formatDetails]
      : null;

  if (!details || details.mimeType !== declaredMimeType) {
    throw new UploadThingError({
      code: "BAD_REQUEST",
      message: "Only genuine JPEG, PNG, and WebP images are supported.",
    });
  }

  if ((metadata.pages ?? 1) > 1) {
    throw new UploadThingError({
      code: "BAD_REQUEST",
      message: "Animated images are not supported.",
    });
  }

  const width = metadata.width ?? 0;
  const height = metadata.height ?? 0;
  if (
    width < MIN_IMAGE_DIMENSION ||
    height < MIN_IMAGE_DIMENSION ||
    width > MAX_IMAGE_DIMENSION ||
    height > MAX_IMAGE_DIMENSION
  ) {
    throw new UploadThingError({
      code: "BAD_REQUEST",
      message: "Image dimensions must be between 64 and 8,000 pixels.",
    });
  }

  return { ...details, width, height };
}

async function deleteUploadThingFile(storageKey: string | null | undefined) {
  if (!storageKey) return;

  try {
    await new UTApi({
      token: getServerEnvironment().UPLOADTHING_TOKEN,
    }).deleteFiles(storageKey);
  } catch (error) {
    console.error("UploadThing cleanup failed.", error);
  }
}

export async function persistUploadedImage({
  input,
  file,
}: {
  input: UploadImageInput;
  file: {
    key: string;
    name: string;
    size: number;
    type: string;
    ufsUrl: string;
  };
}) {
  const existingAsset = await db.mediaAsset.findUnique({
    where: { storageKey: file.key },
    select: { id: true, hostedUrl: true },
  });
  if (existingAsset?.hostedUrl) {
    return { assetId: existingAsset.id, url: existingAsset.hostedUrl };
  }

  let response: Response;
  try {
    response = await fetch(file.ufsUrl, { cache: "no-store" });
  } catch (cause) {
    throw new UploadThingError({
      code: "UPLOAD_FAILED",
      message: "The uploaded image could not be verified.",
      cause,
    });
  }

  if (!response.ok) {
    throw new UploadThingError({
      code: "UPLOAD_FAILED",
      message: "The uploaded image could not be verified.",
    });
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.byteLength !== file.size) {
    throw new UploadThingError({
      code: "BAD_REQUEST",
      message: "The uploaded image size did not match the received file.",
    });
  }

  const inspected = await inspectImage(buffer, file.type);
  const checksumSha256 = createHash("sha256").update(buffer).digest("hex");

  let result: {
    assetId: string;
    url: string;
    oldStorageKey: string | null | undefined;
    detailPath: string | null;
  };

  try {
    result = await db.$transaction(async (transaction) => {
      const asset = await transaction.mediaAsset.create({
        data: {
          format: inspected.format,
          mimeType: inspected.mimeType,
          byteLength: buffer.byteLength,
          width: inspected.width,
          height: inspected.height,
          checksumSha256,
          originalFilename: safeFilename(file.name) || null,
          altText: input.altText,
          hostedUrl: file.ufsUrl,
          storageKey: file.key,
        },
        select: { id: true },
      });

      let oldAsset:
        | { id: string; storageKey: string | null }
        | null
        | undefined;
      let detailPath: string | null = null;

      if (input.target === "PROFILE") {
        const owner = await transaction.profile.findUnique({
          where: { key: PROFILE_KEY },
          select: {
            id: true,
            profileImage: { select: { id: true, storageKey: true } },
          },
        });
        if (!owner) throw new Error("PROFILE_NOT_FOUND");
        oldAsset = owner.profileImage;
        await transaction.profile.update({
          where: { id: owner.id },
          data: { profileImageId: asset.id, profileImageUrl: file.ufsUrl },
        });
      } else if (input.target === "PROJECT") {
        const owner = await transaction.project.findUnique({
          where: { id: input.recordId! },
          select: {
            id: true,
            slug: true,
            coverImage: { select: { id: true, storageKey: true } },
          },
        });
        if (!owner) throw new Error("OWNER_NOT_FOUND");
        oldAsset = owner.coverImage;
        detailPath = `/projects/${owner.slug}`;
        await transaction.project.update({
          where: { id: owner.id },
          data: { coverImageId: asset.id, coverImageUrl: file.ufsUrl },
        });
      } else if (input.target === "CERTIFICATION") {
        const owner = await transaction.certification.findUnique({
          where: { id: input.recordId! },
          select: {
            id: true,
            image: { select: { id: true, storageKey: true } },
          },
        });
        if (!owner) throw new Error("OWNER_NOT_FOUND");
        oldAsset = owner.image;
        await transaction.certification.update({
          where: { id: owner.id },
          data: {
            imageId: asset.id,
            certificateImageUrl: file.ufsUrl,
            imageAltText: input.altText,
          },
        });
      } else if (input.target === "BLOG") {
        const owner = await transaction.blogPost.findUnique({
          where: { id: input.recordId! },
          select: {
            id: true,
            slug: true,
            coverImage: { select: { id: true, storageKey: true } },
          },
        });
        if (!owner) throw new Error("OWNER_NOT_FOUND");
        oldAsset = owner.coverImage;
        detailPath = `/blog/${owner.slug}`;
        await transaction.blogPost.update({
          where: { id: owner.id },
          data: { coverImageId: asset.id, coverImageUrl: file.ufsUrl },
        });
      } else {
        const owner = await transaction.currentBook.findUnique({
          where: { id: input.recordId! },
          select: {
            id: true,
            coverImage: { select: { id: true, storageKey: true } },
          },
        });
        if (!owner) throw new Error("OWNER_NOT_FOUND");
        oldAsset = owner.coverImage;
        await transaction.currentBook.update({
          where: { id: owner.id },
          data: { coverImageId: asset.id, coverImageUrl: file.ufsUrl },
        });
      }

      if (oldAsset) {
        await transaction.mediaAsset.delete({ where: { id: oldAsset.id } });
      }

      return {
        assetId: asset.id,
        url: file.ufsUrl,
        oldStorageKey: oldAsset?.storageKey,
        detailPath,
      };
    });

  } catch (cause) {
    throw new UploadThingError({
      code: "INTERNAL_SERVER_ERROR",
      message:
        cause instanceof Error &&
        ["PROFILE_NOT_FOUND", "OWNER_NOT_FOUND"].includes(cause.message)
          ? "Save this record before uploading an image."
          : "The image could not be attached. Your existing image is unchanged.",
      cause,
    });
  }

  await deleteUploadThingFile(result.oldStorageKey);

  try {
    revalidatePath("/");
    if (input.target === "PROFILE") {
      revalidatePath("/about");
      revalidatePath("/admin/profile");
    } else if (input.target === "PROJECT") {
      revalidatePath("/projects");
      revalidatePath("/admin/projects");
    } else if (input.target === "CERTIFICATION") {
      revalidatePath("/certifications");
      revalidatePath("/admin/certifications");
    } else if (input.target === "BLOG") {
      revalidatePath("/blog");
      revalidatePath("/admin/blog");
    } else {
      revalidatePath("/reading");
      revalidatePath("/admin/reading");
    }
    if (result.detailPath) revalidatePath(result.detailPath);
  } catch (error) {
    console.error("Uploaded image cache invalidation failed.", error);
  }

  return { assetId: result.assetId, url: result.url };
}
