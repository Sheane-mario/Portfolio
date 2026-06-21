import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { z } from "zod";

import { CertificationControls } from "@/features/certifications/certification-controls";
import {
  CertificationForm,
  type CertificationEditorValue,
} from "@/features/certifications/certification-form";
import { getAdminCertification } from "@/features/certifications/certification.repository";
import { requireAdmin } from "@/lib/auth/require-admin";

export const metadata: Metadata = {
  title: "Edit certification",
};

export default async function EditCertificationPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  await connection();
  await requireAdmin();
  const { id } = await params;

  if (!z.string().uuid().safeParse(id).success) notFound();

  const [certification, messages] = await Promise.all([
    getAdminCertification(id),
    searchParams,
  ]);
  if (!certification) notFound();

  const editorValue: CertificationEditorValue = {
    id: certification.id,
    title: certification.title,
    issuer: certification.issuer,
    issueDate: certification.issueDate,
    credentialId: certification.credentialId,
    credentialUrl: certification.verificationUrl,
    certificateImageUrl: certification.certificateImageUrl,
    imageAltText: certification.imageAltText,
    descriptionMarkdown: certification.contextMarkdown,
    displayOrder: certification.displayOrder,
    status: certification.status,
    version: certification.version,
  };

  return (
    <section aria-labelledby="edit-certification-title">
      <div className="flex flex-col justify-between gap-5 border-b border-zinc-800 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-sm text-emerald-300">
            ADMIN / CERTIFICATIONS / EDIT
          </p>
          <h1
            id="edit-certification-title"
            className="mt-3 text-4xl font-semibold"
          >
            {certification.title}
          </h1>
          <p className="mt-3 text-zinc-400">
            Visibility:{" "}
            {certification.status === "PUBLISHED" ? "public" : "hidden"}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {certification.status === "PUBLISHED" ? (
            <Link
              href="/certifications"
              className="inline-flex min-h-10 items-center rounded-md border border-zinc-700 px-4 py-2 text-sm font-semibold"
            >
              View public grid
            </Link>
          ) : null}
          <CertificationControls
            id={certification.id}
            version={certification.version}
            title={certification.title}
            isPublished={certification.status === "PUBLISHED"}
          />
        </div>
      </div>

      {messages.created ? (
        <p className="mt-5 text-sm text-emerald-300" role="status">
          Certification created. Continue editing below.
        </p>
      ) : null}

      <div className="mt-9">
        <CertificationForm certification={editorValue} />
      </div>
    </section>
  );
}
