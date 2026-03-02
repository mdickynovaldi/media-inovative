"use server";

import { createClient, getUser, getUserProfile } from "@/lib/supabase/server";

export type FileUrlResult = {
  error?: string;
  url?: string;
};

const bucketMap: Record<string, string> = {
  pdf: "work-pdfs",
  poster: "work-posters",
  hki: "work-hki",
  other: "work-pdfs",
};

export async function getSignedFileUrlAction(
  filePath: string,
  fileType: string,
): Promise<FileUrlResult> {
  try {
    const user = await getUser();
    if (!user) return { error: "Anda harus login terlebih dahulu" };

    const supabase = await createClient();
    const bucket = bucketMap[fileType] ?? "work-pdfs";

    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrl(filePath, 3600); // 1 hour expiry

    if (error || !data?.signedUrl) {
      return { error: "Gagal membuat URL file" };
    }

    return { url: data.signedUrl };
  } catch {
    return { error: "Gagal mengakses file" };
  }
}

export async function getSignedFileUrlAdminAction(
  filePath: string,
  fileType: string,
): Promise<FileUrlResult> {
  try {
    const profile = await getUserProfile();
    if (!profile || profile.role !== "admin") {
      return { error: "Akses tidak diizinkan" };
    }

    const supabase = await createClient();
    const bucket = bucketMap[fileType] ?? "work-pdfs";

    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrl(filePath, 3600);

    if (error || !data?.signedUrl) {
      return { error: "Gagal membuat URL file" };
    }

    return { url: data.signedUrl };
  } catch {
    return { error: "Gagal mengakses file" };
  }
}
