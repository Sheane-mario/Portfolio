import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import { CertificationControls } from "@/features/certifications/certification-controls";
import { getAdminCertifications } from "@/features/certifications/certification.repository";
import { requireAdmin } from "@/lib/auth/require-admin";

export const metadata: Metadata = {
  title: "Certifications",
};

const statusStyles = {
  DRAFT: "border-zinc-600 text-zinc-300",
  PUBLISHED: "border-emerald-500/50 text-emerald-300",
} as const;

export default async function AdminCertificationsPage({
  searchParams,
}: {
  searchParams: Promise<{
    deleted?: string;
    hidden?: string;
    error?: string;
  }>;
}) {
  await connection();
  await requireAdmin();
  const [certifications, messages] = await Promise.all([
    getAdminCertifications(),
    searchParams,
  ]);

  return (
    <section aria-labelledby="certifications-admin-title">
      <div className="flex flex-col justify-between gap-5 border-b border-zinc-800 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-sm text-emerald-300">
            ADMIN / CERTIFICATIONS
          </p>
          <h1
            id="certifications-admin-title"
            className="mt-3 text-4xl font-semibold"
          >
            Certifications
          </h1>
          <p className="mt-3 max-w-2xl text-zinc-400">
            Create, edit, publish, hide, order, and permanently remove
            certification records.
          </p>
        </div>
        <Link
          href="/admin/certifications/new"
          className="inline-flex min-h-11 items-center justify-center rounded-md bg-emerald-300 px-5 py-3 text-sm font-semibold text-zinc-950"
        >
          New certification
        </Link>
      </div>

      {messages.deleted ? (
        <p className="mt-5 text-sm text-emerald-300" role="status">
          Certification deleted.
        </p>
      ) : null}
      {messages.hidden ? (
        <p className="mt-5 text-sm text-emerald-300" role="status">
          Certification hidden from the public page.
        </p>
      ) : null}
      {messages.error ? (
        <p className="mt-5 text-sm text-red-300" role="alert">
          The requested action could not be completed because the editor was
          stale or the request was invalid.
        </p>
      ) : null}

      {certifications.length ? (
        <div className="mt-7 overflow-x-auto border border-zinc-800">
          <table className="w-full min-w-[62rem] border-collapse text-left text-sm">
            <thead className="bg-zinc-900 text-zinc-400">
              <tr>
                <th className="px-4 py-3 font-medium">Certification</th>
                <th className="px-4 py-3 font-medium">Visibility</th>
                <th className="px-4 py-3 font-medium">Issued</th>
                <th className="px-4 py-3 font-medium">Updated</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {certifications.map((certification) => (
                <tr
                  key={certification.id}
                  className="border-t border-zinc-800"
                >
                  <td className="px-4 py-4">
                    <p className="font-semibold text-zinc-100">
                      {certification.title}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      {certification.issuer}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex border px-2 py-1 font-mono text-xs ${statusStyles[certification.status]}`}
                    >
                      {certification.status === "PUBLISHED"
                        ? "VISIBLE"
                        : "HIDDEN"}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-zinc-400">
                    {certification.issueDate
                      ? certification.issueDate.toLocaleDateString("en", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                          timeZone: "UTC",
                        })
                      : "Not set"}
                  </td>
                  <td className="px-4 py-4 text-zinc-400">
                    {certification.updatedAt.toLocaleDateString("en", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </td>
                  <td className="px-4 py-4">
                    <div className="grid gap-3">
                      <div className="flex gap-3">
                        <Link
                          href={`/admin/certifications/${certification.id}/edit`}
                          className="font-semibold text-emerald-300 underline underline-offset-4"
                        >
                          Edit
                        </Link>
                        {certification.status === "PUBLISHED" ? (
                          <Link
                            href="/certifications"
                            className="text-zinc-300 underline underline-offset-4"
                          >
                            View public grid
                          </Link>
                        ) : null}
                      </div>
                      <CertificationControls
                        id={certification.id}
                        version={certification.version}
                        title={certification.title}
                        isPublished={certification.status === "PUBLISHED"}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-7 border border-dashed border-zinc-700 p-10 text-center">
          <h2 className="text-xl font-semibold">No certifications yet</h2>
          <p className="mt-2 text-zinc-400">
            Create a hidden draft to begin recording a credential.
          </p>
        </div>
      )}
    </section>
  );
}
