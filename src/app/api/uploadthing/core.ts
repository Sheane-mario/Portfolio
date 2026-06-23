import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UTApi, UploadThingError } from "uploadthing/server";

import { auth } from "@/auth";
import { persistUploadedImage } from "@/features/media/media.service";
import {
  IMAGE_SIZE_ERROR_MESSAGE,
  MAX_IMAGE_BYTES,
  UPLOADTHING_MAX_IMAGE_SIZE,
  uploadImageInputSchema,
} from "@/features/media/media.schemas";
import { isAdminSession } from "@/lib/auth/admin";
import { getServerEnvironment } from "@/lib/env";

const upload = createUploadthing();

// UploadThing documents arbitrary numeric sizes such as "5MB", while its
// current FileSize type still lists only powers of two.
const uploadThingMaxImageSize = UPLOADTHING_MAX_IMAGE_SIZE as "4MB";

export const appFileRouter = {
  imageUploader: upload(
    {
      "image/jpeg": {
        maxFileCount: 1,
        maxFileSize: uploadThingMaxImageSize,
      },
      "image/png": {
        maxFileCount: 1,
        maxFileSize: uploadThingMaxImageSize,
      },
      "image/webp": {
        maxFileCount: 1,
        maxFileSize: uploadThingMaxImageSize,
      },
    },
    { awaitServerData: true },
  )
    .input(uploadImageInputSchema)
    .middleware(async ({ input, files }) => {
      const session = await auth();
      const { ADMIN_EMAIL, UPLOADS_ENABLED } = getServerEnvironment();

      if (!UPLOADS_ENABLED) {
        throw new UploadThingError({
          code: "FORBIDDEN",
          message: "Image uploads are disabled.",
        });
      }

      if (!isAdminSession(session, ADMIN_EMAIL)) {
        throw new UploadThingError({
          code: "FORBIDDEN",
          message: "Administrator access is required.",
        });
      }

      if (files.some((file) => file.size > MAX_IMAGE_BYTES)) {
        throw new UploadThingError({
          code: "BAD_REQUEST",
          message: IMAGE_SIZE_ERROR_MESSAGE,
        });
      }

      return { input };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      try {
        return await persistUploadedImage({ input: metadata.input, file });
      } catch (error) {
        try {
          await new UTApi({
            token: getServerEnvironment().UPLOADTHING_TOKEN,
          }).deleteFiles(file.key);
        } catch (cleanupError) {
          console.error("Rejected UploadThing file cleanup failed.", cleanupError);
        }
        throw error;
      }
    }),
} satisfies FileRouter;

export type AppFileRouter = typeof appFileRouter;
