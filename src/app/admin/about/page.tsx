import type { Metadata } from "next";
import { connection } from "next/server";

import { AboutForm } from "@/features/profile/about-form";
import { DeleteEducationForm } from "@/features/profile/delete-education-form";
import {
  EducationForm,
  type EducationRecord,
} from "@/features/profile/education-form";
import {
  getAdminEducation,
  getProfile,
} from "@/features/profile/profile.repository";

export const metadata: Metadata = {
  title: "About",
};

function dateInput(date: Date | null) {
  return date?.toISOString().slice(0, 10) ?? null;
}

const newEducation: EducationRecord = {
  institution: "",
  qualification: "",
  fieldOfStudy: null,
  location: null,
  startDate: null,
  endDate: null,
  isCurrent: false,
  descriptionMarkdown: null,
  institutionUrl: null,
  isActive: true,
  displayOrder: 0,
  version: 0,
};

export default async function AdminAboutPage() {
  await connection();
  const [profile, education] = await Promise.all([
    getProfile(),
    getAdminEducation(),
  ]);

  return (
    <div className="grid gap-14">
      <section aria-labelledby="about-title">
        <p className="font-mono text-sm text-emerald-300">ADMIN / ABOUT</p>
        <h1 id="about-title" className="mt-3 text-4xl font-semibold">
          Biography and interests
        </h1>
        <p className="mt-4 mb-9 max-w-2xl leading-7 text-zinc-400">
          The biography, passion role, and hobbies are live content. Preview
          Markdown before saving.
        </p>
        <AboutForm
          profile={{
            passionRole: profile?.passionRole ?? null,
            aboutIntroMarkdown: profile?.aboutIntroMarkdown ?? "",
            hobbies: profile?.hobbies ?? [],
            version: profile?.version ?? 0,
          }}
        />
      </section>

      <section aria-labelledby="education-title">
        <div className="border-b border-zinc-800 pb-5">
          <p className="font-mono text-sm text-emerald-300">
            ABOUT / EDUCATION
          </p>
          <h2 id="education-title" className="mt-2 text-3xl font-semibold">
            Education records
          </h2>
          <p className="mt-3 max-w-2xl text-zinc-400">
            Inactive records remain saved but do not appear on the public About
            page.
          </p>
        </div>

        <details className="mt-7 border border-zinc-800 bg-zinc-900/40 p-5">
          <summary className="cursor-pointer font-semibold text-emerald-200">
            Add education
          </summary>
          <div className="mt-6">
            <EducationForm education={newEducation} />
          </div>
        </details>

        <div className="mt-6 grid gap-4">
          {education.map((item) => {
            const record: EducationRecord = {
              ...item,
              startDate: dateInput(item.startDate),
              endDate: dateInput(item.endDate),
            };

            return (
              <details
                key={item.id}
                className="border border-zinc-800 bg-zinc-900/40 p-5"
              >
                <summary className="cursor-pointer font-semibold">
                  {item.institution} â€” {item.qualification}
                  <span className="ml-3 text-xs font-normal text-zinc-500">
                    {item.isActive ? "Visible" : "Inactive"}
                  </span>
                </summary>
                <div className="mt-6">
                  <EducationForm education={record} />
                  <DeleteEducationForm
                    id={item.id}
                    version={item.version}
                    institution={item.institution}
                  />
                </div>
              </details>
            );
          })}
        </div>
      </section>
    </div>
  );
}
