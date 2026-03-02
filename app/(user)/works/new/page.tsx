import { createClient } from "@/lib/supabase/server";
import { WorkForm } from "@/components/features/works/work-form";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Buat Karya — Cakrawala EduLab",
  description: "Buat karya akademik baru",
};

export default async function NewWorkPage() {
  const supabase = await createClient();
  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order");

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Buat Karya Baru</h1>
        <p className="text-muted-foreground">
          Isi informasi karya akademik Anda
        </p>
      </div>

      <WorkForm categories={categories ?? []} />
    </div>
  );
}
