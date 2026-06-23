import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Prisma } from "@/generated/prisma/client";

const deleteFiles = vi.fn();

vi.mock("uploadthing/server", () => ({
  UTApi: class {
    deleteFiles = deleteFiles;
  },
}));

vi.mock("@/lib/env", () => ({
  getServerEnvironment: () => ({
    UPLOADTHING_TOKEN: "test-uploadthing-token",
  }),
}));

import {
  deleteMediaAssetIfUnreferenced,
  deleteRemoteMediaFile,
} from "@/features/media/media-cleanup";

function transactionWithAsset(
  asset: {
    storageKey: string | null;
    profileImageFor?: { id: string } | null;
    projectCoverFor?: { id: string } | null;
    certificationImageFor?: { id: string } | null;
    blogCoverFor?: { id: string } | null;
    currentBookCoverFor?: { id: string } | null;
  } | null,
) {
  return {
    mediaAsset: {
      findUnique: vi.fn().mockResolvedValue(asset),
      delete: vi.fn().mockResolvedValue({ id: "media-1" }),
    },
  } as unknown as Prisma.TransactionClient;
}

describe("media cleanup", () => {
  beforeEach(() => {
    deleteFiles.mockReset();
    vi.restoreAllMocks();
  });

  it("deletes unreferenced local media and returns its remote key", async () => {
    const transaction = transactionWithAsset({
      storageKey: "remote-key",
      profileImageFor: null,
      projectCoverFor: null,
      certificationImageFor: null,
      blogCoverFor: null,
      currentBookCoverFor: null,
    });

    await expect(
      deleteMediaAssetIfUnreferenced(transaction, "media-1"),
    ).resolves.toBe("remote-key");
    expect(transaction.mediaAsset.delete).toHaveBeenCalledWith({
      where: { id: "media-1" },
    });
  });

  it("preserves media that is still referenced by another record", async () => {
    const transaction = transactionWithAsset({
      storageKey: "shared-key",
      profileImageFor: null,
      projectCoverFor: { id: "project-2" },
      certificationImageFor: null,
      blogCoverFor: null,
      currentBookCoverFor: null,
    });

    await expect(
      deleteMediaAssetIfUnreferenced(transaction, "media-1"),
    ).resolves.toBeNull();
    expect(transaction.mediaAsset.delete).not.toHaveBeenCalled();
  });

  it("logs remote deletion failures without throwing", async () => {
    const error = new Error("provider unavailable");
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    deleteFiles.mockRejectedValueOnce(error);

    await expect(deleteRemoteMediaFile("remote-key")).resolves.toBeUndefined();
    expect(consoleError).toHaveBeenCalledWith(
      'UploadThing cleanup failed for media key "remote-key".',
      error,
    );
  });
});
