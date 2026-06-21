import type { Metadata } from "next";
import { connection } from "next/server";

import {
  CertificationForm,
  type CertificationEditorValue,
} from "@/features/certifications/certification-form";
import { requireAdmin } from "@/lib/auth/require-admin";

export const metadata: Metadata = {
  title: "New certification",
};

const newCertification: CertificationEditorValue = {
  title: "",
  issuer: "",
  issueDate: null,
  credentialId: null,
  credentialUrl: null,
  certificateImageUrl: null,
  imageAltText: null,
  descriptionMarkdown: null,
  displayOrder: 0,
  status: "DRAFT",
  version: 0,
};

export default async function NewCertificationPage() {
  await connection();
  await requireAdmin();

  return (
    <section aria-labelledby="new-certification-title">
      <p className="font-mono text-sm text-emerald-300">
        ADMIN / CERTIFICATIONS / NEW
      </p>
      <h1
        id="new-certification-title"
        className="mt-3 text-4xl font-semibold"
      >
        New certification
      </h1>
      <p className="mt-4 mb-9 max-w-3xl leading-7 text-zinc-400">
        Start with a private record, preview the certificate and Markdown
        context, then publish when every public field is ready.
      </p>
      <CertificationForm certification={newCertification} />
    </section>
  );
}
