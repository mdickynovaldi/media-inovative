import { createClient } from "@/lib/supabase/server";
import { CategoryManager } from "@/components/features/admin/category-manager";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Kategori — Admin — Cakrawala EduLab" };

export default async function AdminCategoriesPage() {
  const supabase = await createClient();
  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Kelola Kategori</h1>
        <p className="text-muted-foreground">Atur kategori jenis karya</p>
      </div>
      <CategoryManager categories={categories ?? []} />
    </div>
  );
}
