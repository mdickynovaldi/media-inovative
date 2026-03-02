"use server";

import { createClient, getUser } from "@/lib/supabase/server";
import { profileSchema } from "@/lib/validation/profile";
import { revalidatePath } from "next/cache";

export type ActionResult = {
  error?: string;
  success?: boolean;
};

export async function updateProfileAction(formData: FormData): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return { error: "Anda harus login terlebih dahulu" };

  const rawData = {
    full_name: formData.get("full_name") as string,
    bio: formData.get("bio") as string,
    institution: formData.get("institution") as string,
    study_program: formData.get("study_program") as string,
    academic_level: formData.get("academic_level") as string,
    research_interests: formData.get("research_interests") as string,
    email: formData.get("email") as string,
    linkedin_url: formData.get("linkedin_url") as string,
    orcid_url: formData.get("orcid_url") as string,
    google_scholar_url: formData.get("google_scholar_url") as string,
    sinta_url: formData.get("sinta_url") as string,
    is_public: formData.get("is_public") === "true",
  };

  const parsed = profileSchema.safeParse(rawData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid" };
  }

  const supabase = await createClient();

  const updateData: Record<string, unknown> = {
    full_name: parsed.data.full_name,
    bio: parsed.data.bio || null,
    institution: parsed.data.institution || null,
    study_program: parsed.data.study_program || null,
    academic_level: parsed.data.academic_level || null,
    research_interests: parsed.data.research_interests || null,
    email: parsed.data.email || null,
    linkedin_url: parsed.data.linkedin_url || null,
    orcid_url: parsed.data.orcid_url || null,
    google_scholar_url: parsed.data.google_scholar_url || null,
    sinta_url: parsed.data.sinta_url || null,
    is_public: parsed.data.is_public,
  };

  const { error } = await supabase
    .from("profiles")
    .update(updateData)
    .eq("id", user.id);

  if (error) {
    return { error: "Gagal menyimpan profil" };
  }

  revalidatePath("/profile");
  return { success: true };
}

export async function uploadAvatarAction(formData: FormData): Promise<ActionResult & { url?: string }> {
  const user = await getUser();
  if (!user) return { error: "Anda harus login terlebih dahulu" };

  const file = formData.get("file") as File;
  if (!file || file.size === 0) return { error: "File tidak ditemukan" };

  // Validate file
  const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
  if (!allowedTypes.includes(file.type)) {
    return { error: "Format file tidak didukung. Gunakan JPEG, PNG, WebP, atau GIF." };
  }
  if (file.size > 5 * 1024 * 1024) {
    return { error: "Ukuran file maksimal 5MB" };
  }

  const supabase = await createClient();
  const ext = file.name.split(".").pop() ?? "jpg";
  const filePath = `${user.id}/avatar.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(filePath, file, { upsert: true });

  if (uploadError) {
    return { error: "Gagal mengunggah foto profil" };
  }

  const { data: { publicUrl } } = supabase.storage
    .from("avatars")
    .getPublicUrl(filePath);

  // Update profile with avatar URL
  await supabase
    .from("profiles")
    .update({ avatar_url: publicUrl })
    .eq("id", user.id);

  revalidatePath("/profile");
  return { success: true, url: publicUrl };
}

export async function uploadCvAction(formData: FormData): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return { error: "Anda harus login terlebih dahulu" };

  const file = formData.get("file") as File;
  if (!file || file.size === 0) return { error: "File tidak ditemukan" };

  if (file.type !== "application/pdf") {
    return { error: "CV harus berformat PDF" };
  }
  if (file.size > 10 * 1024 * 1024) {
    return { error: "Ukuran CV maksimal 10MB" };
  }

  const supabase = await createClient();
  const filePath = `${user.id}/cv.pdf`;

  const { error: uploadError } = await supabase.storage
    .from("cv-files")
    .upload(filePath, file, { upsert: true });

  if (uploadError) {
    return { error: "Gagal mengunggah CV" };
  }

  await supabase
    .from("profiles")
    .update({ cv_file_path: filePath })
    .eq("id", user.id);

  revalidatePath("/profile");
  return { success: true };
}
