import type { Metadata } from "next";
import { connection } from "next/server";

import { ProfileForm } from "@/features/profile/profile-form";
import { getProfile } from "@/features/profile/profile.repository";

export const metadata: Metadata = {
  title: "Profile",
};

export default async function AdminProfilePage() {
  await connection();
  const profile = await getProfile();

  return (
    <section aria-labelledby="profile-title">
      <p className="font-mono text-sm text-emerald-300">ADMIN / PROFILE</p>
      <h1 id="profile-title" className="mt-3 text-4xl font-semibold">
        Public profile
      </h1>
      <p className="mt-4 mb-9 max-w-2xl leading-7 text-zinc-400">
        These fields power the homepage and update publicly as soon as they are
        saved.
      </p>
      <ProfileForm
        profile={{
          fullName: profile?.fullName ?? "",
          id: profile?.id,
          professionalHeadline: profile?.professionalHeadline ?? "",
          shortBio: profile?.shortBio ?? "",
          location: profile?.location ?? null,
          profileImageUrl: profile?.profileImageUrl ?? null,
          profileImageAltText: profile?.profileImage?.altText ?? "",
          mainInterests: profile?.mainInterests ?? [],
          version: profile?.version ?? 0,
        }}
      />
    </section>
  );
}
