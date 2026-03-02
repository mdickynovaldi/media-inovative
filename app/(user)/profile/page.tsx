import { createClient, getUserProfile } from "@/lib/supabase/server";
import { ProfileForm } from "@/components/features/profile/profile-form";
import { redirect } from "next/navigation";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Profil — Cakrawala EduLab",
  description: "Kelola profil akademik Anda",
};

export default async function ProfilePage() {
  const profile = await getUserProfile();
  if (!profile) redirect("/login");

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Profil Saya</h1>
        <p className="text-muted-foreground">
          Kelola informasi akademik dan profil publik Anda
        </p>
      </div>

      <ProfileForm profile={profile} />
    </div>
  );
}
