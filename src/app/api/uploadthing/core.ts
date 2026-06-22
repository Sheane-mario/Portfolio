import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UTApi, UploadThingError } from "uploadthing/server";

import { auth } from "@/auth";
import { persistUploadedImage } from "@/features/media/media.service";
import { uploadImageInputSchema } from "@/features/media/media.schemas";
import { isAdminSession } from "@/lib/auth/admin";
import { getAuthEnvironment } from "@/lib/auth/environment";

const upload = createUploadthing();

export const appFileRouter = {
  imageUploader: upload(
    {
      "image/jpeg": { maxFileCount: 1, maxFileSize: "8MB" },
      "image/png": { maxFileCount: 1, maxFileSize: "8MB" },
      "image/webp": { maxFileCount: 1, maxFileSize: "8MB" },
    },
    { awaitServerData: true },
  )
    .input(uploadImageInputSchema)
    .middleware(async ({ input }) => {
      const session = await auth();
      const { ADMIN_EMAIL } = getAuthEnvironment();

      if (!isAdminSession(session, ADMIN_EMAIL)) {
        throw new UploadThingError({
          code: "FORBIDDEN",
          message: "Administrator access is required.",
        });
      }

      return { input };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      try {
        return await persistUploadedImage({ input: metadata.input, file });
      } catch (error) {
        try {
          await new UTApi().deleteFiles(file.key);
        } catch (cleanupError) {
          console.error("Rejected UploadThing file cleanup failed.", cleanupError);
        }
        throw error;
      }
    }),
} satisfies FileRouter;

export type AppFileRouter = typeof appFileRouter;
