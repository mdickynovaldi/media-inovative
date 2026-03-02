"use server";

import { createClient, getUser, getUserProfile } from "@/lib/supabase/server";
import { reviewWithFeedbackSchema } from "@/lib/validation/works";
import { revalidatePath } from "next/cache";

export type ActionResult = {
  error?: string;
  success?: boolean;
};

async function requireAdmin() {
  const profile = await getUserProfile();
  if (!profile || profile.role !== "admin") {
    throw new Error("Unauthorized");
  }
  return profile;
}

export async function reviewWorkAction(formData: FormData): Promise<ActionResult> {
  try {
    const admin = await requireAdmin();
    const supabase = await createClient();

    const rawData = {
      work_id: formData.get("work_id") as string,
      new_status: formData.get("new_status") as string,
      feedback: formData.get("feedback") as string,
    };

    const parsed = reviewWithFeedbackSchema.safeParse(rawData);
    if (!parsed.success) {
      return { error: parsed.error.issues[0]?.message ?? "Data tidak valid" };
    }

    // Get current work status
    const { data: work } = await supabase
      .from("works")
      .select("id, status, user_id")
      .eq("id", parsed.data.work_id)
      .single();

    if (!work) return { error: "Karya tidak ditemukan" };

    // Update work status
    const updateData: Record<string, unknown> = {
      status: parsed.data.new_status,
    };
    if (parsed.data.new_status === "published") {
      updateData.published_at = new Date().toISOString();
    }

    const { error: updateError } = await supabase
      .from("works")
      .update(updateData)
      .eq("id", parsed.data.work_id);

    if (updateError) return { error: "Gagal mengubah status karya" };

    // Create review log
    await supabase.from("review_logs").insert({
      work_id: parsed.data.work_id,
      reviewer_id: admin.id,
      old_status: work.status,
      new_status: parsed.data.new_status,
      feedback: parsed.data.feedback || null,
    });

    // Create notification for user
    const statusLabels: Record<string, string> = {
      approved: "disetujui",
      rejected: "ditolak",
      revision: "perlu revisi",
      published: "dipublikasi",
    };

    await supabase.from("notifications").insert({
      user_id: work.user_id,
      type: "review_result",
      title: `Karya Anda ${statusLabels[parsed.data.new_status] ?? "diperbarui"}`,
      message: parsed.data.feedback || `Status karya Anda telah diubah ke "${statusLabels[parsed.data.new_status] ?? parsed.data.new_status}"`,
      link: `/works/${parsed.data.work_id}`,
    });

    // Audit log
    await supabase.from("audit_logs").insert({
      actor_id: admin.id,
      action: `review_${parsed.data.new_status}`,
      entity_type: "works",
      entity_id: parsed.data.work_id,
      metadata: {
        old_status: work.status,
        new_status: parsed.data.new_status,
        feedback: parsed.data.feedback || null,
      },
    });

    revalidatePath("/admin/submissions");
    revalidatePath(`/admin/submissions/${parsed.data.work_id}`);
    return { success: true };
  } catch {
    return { error: "Aksi tidak diizinkan" };
  }
}

export async function createCategoryAction(formData: FormData): Promise<ActionResult> {
  try {
    await requireAdmin();
    const supabase = await createClient();

    const name = formData.get("name") as string;
    const description = formData.get("description") as string;

    if (!name || name.trim().length < 2) {
      return { error: "Nama kategori minimal 2 karakter" };
    }

    const slug = name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");

    const { error } = await supabase.from("categories").insert({
      name: name.trim(),
      slug,
      description: description || null,
    });

    if (error) {
      if (error.code === "23505") return { error: "Kategori sudah ada" };
      return { error: "Gagal membuat kategori" };
    }

    revalidatePath("/admin/categories");
    return { success: true };
  } catch {
    return { error: "Aksi tidak diizinkan" };
  }
}

export async function updateCategoryAction(id: string, formData: FormData): Promise<ActionResult> {
  try {
    await requireAdmin();
    const supabase = await createClient();

    const name = formData.get("name") as string;
    const description = formData.get("description") as string;

    if (!name || name.trim().length < 2) {
      return { error: "Nama kategori minimal 2 karakter" };
    }

    const slug = name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");

    const { error } = await supabase
      .from("categories")
      .update({ name: name.trim(), slug, description: description || null })
      .eq("id", id);

    if (error) return { error: "Gagal mengubah kategori" };

    revalidatePath("/admin/categories");
    return { success: true };
  } catch {
    return { error: "Aksi tidak diizinkan" };
  }
}

export async function deleteCategoryAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    const supabase = await createClient();

    const { error } = await supabase.from("categories").update({ is_active: false }).eq("id", id);
    if (error) return { error: "Gagal menghapus kategori" };

    revalidatePath("/admin/categories");
    return { success: true };
  } catch {
    return { error: "Aksi tidak diizinkan" };
  }
}

export async function toggleUserStatusAction(userId: string): Promise<ActionResult> {
  try {
    const admin = await requireAdmin();
    const supabase = await createClient();

    const { data: targetUser } = await supabase
      .from("profiles")
      .select("id, is_active, full_name")
      .eq("id", userId)
      .single();

    if (!targetUser) return { error: "Pengguna tidak ditemukan" };

    const { error } = await supabase
      .from("profiles")
      .update({ is_active: !targetUser.is_active })
      .eq("id", userId);

    if (error) return { error: "Gagal mengubah status pengguna" };

    // Audit log
    await supabase.from("audit_logs").insert({
      actor_id: admin.id,
      action: targetUser.is_active ? "deactivate_user" : "activate_user",
      entity_type: "profiles",
      entity_id: userId,
      metadata: { user_name: targetUser.full_name },
    });

    revalidatePath("/admin/users");
    return { success: true };
  } catch {
    return { error: "Aksi tidak diizinkan" };
  }
}
