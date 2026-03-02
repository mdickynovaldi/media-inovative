"use server";

import { createClient, getUser } from "@/lib/supabase/server";
import { workSchema } from "@/lib/validation/works";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type ActionResult = {
  error?: string;
  success?: boolean;
  id?: string;
};

function generateSlug(length = 10): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export async function createWorkAction(formData: FormData): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return { error: "Anda harus login terlebih dahulu" };

  const rawData = {
    title: formData.get("title") as string,
    description: formData.get("description") as string,
    abstract: formData.get("abstract") as string,
    category_id: formData.get("category_id") as string,
    work_type: formData.get("work_type") as string,
    year: formData.get("year") ? Number(formData.get("year")) : undefined,
    doi: formData.get("doi") as string,
    license: formData.get("license") as string,
    advisor: formData.get("advisor") as string,
    affiliation: formData.get("affiliation") as string,
    is_public: formData.get("is_public") === "true",
  };

  const parsed = workSchema.safeParse(rawData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid" };
  }

  const supabase = await createClient();

  const { data: work, error } = await supabase
    .from("works")
    .insert({
      user_id: user.id,
      title: parsed.data.title,
      description: parsed.data.description || null,
      abstract: parsed.data.abstract || null,
      category_id: parsed.data.category_id || null,
      work_type: parsed.data.work_type,
      year: parsed.data.year ?? null,
      doi: parsed.data.doi || null,
      license: parsed.data.license || null,
      advisor: parsed.data.advisor || null,
      affiliation: parsed.data.affiliation || null,
      is_public: parsed.data.is_public,
      public_slug: parsed.data.is_public ? generateSlug() : null,
      status: "draft",
    })
    .select("id")
    .single();

  if (error) {
    return { error: "Gagal membuat karya" };
  }

  // Handle tags
  if (parsed.data.tags && parsed.data.tags.length > 0 && work) {
    for (const tagName of parsed.data.tags) {
      const slug = tagName.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");

      // Upsert tag
      const { data: tag } = await supabase
        .from("tags")
        .upsert({ name: tagName, slug }, { onConflict: "name" })
        .select("id")
        .single();

      if (tag) {
        await supabase.from("work_tags").insert({ work_id: work.id, tag_id: tag.id });
      }
    }
  }

  revalidatePath("/works");
  redirect(`/works/${work.id}`);
}

export async function updateWorkAction(workId: string, formData: FormData): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return { error: "Anda harus login terlebih dahulu" };

  const supabase = await createClient();

  // Verify ownership
  const { data: existingWork } = await supabase
    .from("works")
    .select("id, user_id, status, public_slug")
    .eq("id", workId)
    .single();

  if (!existingWork || existingWork.user_id !== user.id) {
    return { error: "Karya tidak ditemukan" };
  }

  const rawData = {
    title: formData.get("title") as string,
    description: formData.get("description") as string,
    abstract: formData.get("abstract") as string,
    category_id: formData.get("category_id") as string,
    work_type: formData.get("work_type") as string,
    year: formData.get("year") ? Number(formData.get("year")) : undefined,
    doi: formData.get("doi") as string,
    license: formData.get("license") as string,
    advisor: formData.get("advisor") as string,
    affiliation: formData.get("affiliation") as string,
    is_public: formData.get("is_public") === "true",
  };

  const parsed = workSchema.safeParse(rawData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid" };
  }

  const publicSlug = parsed.data.is_public
    ? (existingWork.public_slug || generateSlug())
    : null;

  const { error } = await supabase
    .from("works")
    .update({
      title: parsed.data.title,
      description: parsed.data.description || null,
      abstract: parsed.data.abstract || null,
      category_id: parsed.data.category_id || null,
      work_type: parsed.data.work_type,
      year: parsed.data.year ?? null,
      doi: parsed.data.doi || null,
      license: parsed.data.license || null,
      advisor: parsed.data.advisor || null,
      affiliation: parsed.data.affiliation || null,
      is_public: parsed.data.is_public,
      public_slug: publicSlug,
    })
    .eq("id", workId);

  if (error) {
    return { error: "Gagal menyimpan perubahan" };
  }

  revalidatePath(`/works/${workId}`);
  revalidatePath("/works");
  return { success: true };
}

export async function submitWorkAction(workId: string): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return { error: "Anda harus login terlebih dahulu" };

  const supabase = await createClient();

  const { data: work } = await supabase
    .from("works")
    .select("id, user_id, status")
    .eq("id", workId)
    .single();

  if (!work || work.user_id !== user.id) {
    return { error: "Karya tidak ditemukan" };
  }

  if (work.status !== "draft" && work.status !== "revision") {
    return { error: "Karya tidak bisa disubmit dari status ini" };
  }

  const { error } = await supabase
    .from("works")
    .update({
      status: "submitted",
      submitted_at: new Date().toISOString(),
    })
    .eq("id", workId);

  if (error) return { error: "Gagal mensubmit karya" };

  revalidatePath(`/works/${workId}`);
  revalidatePath("/works");
  return { success: true };
}

export async function deleteWorkAction(workId: string): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return { error: "Anda harus login terlebih dahulu" };

  const supabase = await createClient();

  const { error } = await supabase
    .from("works")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", workId)
    .eq("user_id", user.id);

  if (error) return { error: "Gagal menghapus karya" };

  revalidatePath("/works");
  redirect("/works");
}

export async function uploadWorkFileAction(formData: FormData): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return { error: "Anda harus login terlebih dahulu" };

  const workId = formData.get("work_id") as string;
  const fileType = formData.get("file_type") as string; // pdf, poster, hki
  const file = formData.get("file") as File;

  if (!file || file.size === 0) return { error: "File tidak ditemukan" };
  if (!workId) return { error: "Work ID tidak ditemukan" };

  const supabase = await createClient();

  // Verify ownership
  const { data: work } = await supabase
    .from("works")
    .select("id, user_id")
    .eq("id", workId)
    .single();

  if (!work || work.user_id !== user.id) {
    return { error: "Karya tidak ditemukan" };
  }

  // Determine bucket and validate
  let bucket: string;
  let maxSize: number;
  let allowedTypes: string[];

  switch (fileType) {
    case "pdf":
      bucket = "work-pdfs";
      maxSize = 20 * 1024 * 1024;
      allowedTypes = ["application/pdf"];
      break;
    case "poster":
      bucket = "work-posters";
      maxSize = 5 * 1024 * 1024;
      allowedTypes = ["image/jpeg", "image/png", "image/webp"];
      break;
    case "hki":
      bucket = "work-hki";
      maxSize = 20 * 1024 * 1024;
      allowedTypes = ["application/pdf", "image/jpeg", "image/png"];
      break;
    default:
      return { error: "Jenis file tidak valid" };
  }

  if (!allowedTypes.includes(file.type)) {
    return { error: `Format file tidak didukung untuk ${fileType}` };
  }
  if (file.size > maxSize) {
    return { error: `Ukuran file maksimal ${maxSize / (1024 * 1024)}MB` };
  }

  // Sanitize filename
  const sanitizedName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const filePath = `${user.id}/${workId}/${Date.now()}_${sanitizedName}`;

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(filePath, file);

  if (uploadError) {
    return { error: "Gagal mengunggah file" };
  }

  // Save file metadata
  const { error: dbError } = await supabase.from("work_files").insert({
    work_id: workId,
    file_type: fileType as "pdf" | "poster" | "hki" | "other",
    file_path: filePath,
    file_name: file.name,
    mime_type: file.type,
    file_size: file.size,
  });

  if (dbError) {
    return { error: "Gagal menyimpan metadata file" };
  }

  revalidatePath(`/works/${workId}`);
  return { success: true };
}

export async function deleteWorkFileAction(fileId: string, workId: string): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return { error: "Anda harus login terlebih dahulu" };

  const supabase = await createClient();

  // Get file info
  const { data: fileRecord } = await supabase
    .from("work_files")
    .select("*, works!work_files_work_id_fkey(user_id)")
    .eq("id", fileId)
    .single();

  if (!fileRecord) return { error: "File tidak ditemukan" };

  const worksData = fileRecord.works as unknown as { user_id: string } | null;
  if (worksData?.user_id !== user.id) {
    return { error: "Anda tidak memiliki akses" };
  }

  // Determine bucket
  const bucketMap: Record<string, string> = {
    pdf: "work-pdfs",
    poster: "work-posters",
    hki: "work-hki",
    other: "work-pdfs",
  };
  const bucket = bucketMap[fileRecord.file_type] ?? "work-pdfs";

  // Delete from storage
  await supabase.storage.from(bucket).remove([fileRecord.file_path]);

  // Delete metadata
  await supabase.from("work_files").delete().eq("id", fileId);

  revalidatePath(`/works/${workId}`);
  return { success: true };
}

export async function addWorkLinkAction(workId: string, url: string, label: string): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return { error: "Anda harus login terlebih dahulu" };

  const supabase = await createClient();

  const { error } = await supabase.from("work_links").insert({
    work_id: workId,
    url,
    label,
  });

  if (error) return { error: "Gagal menambahkan link" };

  revalidatePath(`/works/${workId}`);
  return { success: true };
}

export async function deleteWorkLinkAction(linkId: string, workId: string): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return { error: "Anda harus login terlebih dahulu" };

  const supabase = await createClient();
  await supabase.from("work_links").delete().eq("id", linkId);

  revalidatePath(`/works/${workId}`);
  return { success: true };
}
