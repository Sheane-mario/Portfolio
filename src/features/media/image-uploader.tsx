"use client";

import { useEffect, useId, useMemo, useState } from "react";

import {
  MAX_IMAGE_SIZE_LABEL,
  type MediaTarget,
  validateImageSelection,
} from "@/features/media/media.schemas";
import { useUploadThing } from "@/features/media/uploadthing-client";

type ImageUploaderProps = {
  target: MediaTarget;
  recordId?: string;
  currentUrl: string;
  previewAlt: string;
  altText?: string;
  onAltTextChange?: (value: string) => void;
  onUploaded: (url: string, altText: string) => void;
  aspectClassName?: string;
  objectFitClassName?: string;
};

function formatBytes(bytes: number) {
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export function ImageUploader({
  target,
  recordId,
  currentUrl,
  previewAlt,
  altText: controlledAltText,
  onAltTextChange,
  onUploaded,
  aspectClassName = "aspect-video",
  objectFitClassName = "object-cover",
}: ImageUploaderProps) {
  const id = useId();
  const [file, setFile] = useState<File | null>(null);
  const [localAltText, setLocalAltText] = useState(controlledAltText ?? "");
  const [message, setMessage] = useState("");
  const [progress, setProgress] = useState(0);
  const altText = onAltTextChange ? (controlledAltText ?? "") : localAltText;
  const canUploadToRecord = target === "PROFILE" || Boolean(recordId);

  const { startUpload, isUploading } = useUploadThing("imageUploader", {
    uploadProgressGranularity: "fine",
    onUploadProgress: setProgress,
    onUploadError(error) {
      setMessage(error.message || "The image upload failed.");
    },
  });

  const previewUrl = useMemo(
    () => (file ? URL.createObjectURL(file) : null),
    [file],
  );

  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );

  function updateAltText(value: string) {
    if (onAltTextChange) onAltTextChange(value);
    else setLocalAltText(value);
  }

  function chooseFile(selected: File | null) {
    setMessage("");
    setProgress(0);

    if (!selected) {
      setFile(null);
      return;
    }
    const validationError = validateImageSelection(selected);
    if (validationError) {
      setFile(null);
      setMessage(validationError);
      return;
    }

    setFile(selected);
  }

  async function uploadImage() {
    const normalizedAltText = altText.trim();
    if (!file) {
      setMessage("Choose an image first.");
      return;
    }
    if (!normalizedAltText) {
      setMessage("Add useful alternative text before uploading.");
      return;
    }
    if (!canUploadToRecord) {
      setMessage("Save this record first, then upload its image.");
      return;
    }

    setMessage("");
    const result = await startUpload([file], {
      target,
      recordId: recordId ?? null,
      altText: normalizedAltText,
    });
    const uploaded = result?.[0]?.serverData;

    if (uploaded?.url) {
      onUploaded(uploaded.url, normalizedAltText);
      setFile(null);
      setProgress(100);
      setMessage("Image uploaded and attached.");
    }
  }

  const displayedUrl = previewUrl ?? currentUrl;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="grid content-start gap-4">
        <div className="admin-field">
          <label htmlFor={`${id}-file`}>Upload image</label>
          <input
            id={`${id}-file`}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            disabled={isUploading || !canUploadToRecord}
            onChange={(event) => chooseFile(event.target.files?.[0] ?? null)}
          />
          <p className="admin-field-description">
            JPEG, PNG, or WebP. Maximum {MAX_IMAGE_SIZE_LABEL}. Minimum 64 × 64
            pixels.
            {!canUploadToRecord ? " Save this record before uploading." : ""}
          </p>
        </div>

        <div className="admin-field">
          <label htmlFor={`${id}-alt`}>Image alternative text</label>
          <textarea
            id={`${id}-alt`}
            value={altText}
            maxLength={500}
            rows={3}
            disabled={isUploading}
            onChange={(event) => updateAltText(event.target.value)}
          />
          <p className="admin-field-description">
            Describe the image’s useful visual content.
          </p>
        </div>

        {file ? (
          <p className="text-sm text-zinc-400">
            {file.name} · {formatBytes(file.size)}
          </p>
        ) : null}

        <button
          type="button"
          disabled={!file || isUploading || !canUploadToRecord}
          className="min-h-11 w-fit rounded-md border border-emerald-400 px-4 py-2 text-sm font-semibold text-emerald-200 disabled:cursor-not-allowed disabled:opacity-50"
          onClick={uploadImage}
        >
          {isUploading ? `Uploading… ${progress}%` : "Upload and attach image"}
        </button>

        <p
          role={message.toLowerCase().includes("failed") ? "alert" : "status"}
          className="text-sm text-zinc-300"
        >
          {message}
        </p>
      </div>

      <div
        className={`${aspectClassName} overflow-hidden border border-zinc-800 bg-zinc-950`}
      >
        {displayedUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={displayedUrl}
            alt={altText || previewAlt}
            className={`size-full ${objectFitClassName}`}
          />
        ) : (
          <div className="grid size-full place-items-center text-sm text-zinc-500">
            Image preview
          </div>
        )}
      </div>
    </div>
  );
}
