import { createClient, getUser } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import { WorkForm } from "@/components/features/works/work-form";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Edit Karya — Cakrawala EduLab",
};

export default async function EditWorkPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getUser();
  if (!user) redirect("/login");

  const supabase = await createClient();

  const { data: work } = await supabase
    .from("works")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .is("deleted_at", null)
    .single();

  if (!work) notFound();

  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order");

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Edit Karya</h1>
        <p className="text-muted-foreground">
          Perbarui informasi karya akademik Anda
        </p>
      </div>

      <WorkForm work={work} categories={categories ?? []} />
    </div>
  );
}
