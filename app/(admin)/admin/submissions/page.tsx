import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { WORK_STATUSES } from "@/lib/constants";
import type { WorkStatus } from "@/lib/types/database";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Review Karya — Admin — Cakrawala EduLab",
};

export default async function AdminSubmissionsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status: filterStatus } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("works")
    .select(`
      id, title, status, work_type, submitted_at, created_at,
      profiles!works_user_id_fkey(full_name, institution),
      categories(name)
    `)
    .is("deleted_at", null)
    .order("submitted_at", { ascending: false, nullsFirst: false });

  if (filterStatus) {
    query = query.eq("status", filterStatus as WorkStatus);
  } else {
    query = query.in("status", ["submitted", "revision"]);
  }

  const { data: submissions } = await query.limit(50);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Review Karya</h1>
        <p className="text-muted-foreground">Tinjau dan moderasi submission karya</p>
      </div>

      {/* Status Filter */}
      <div className="flex gap-2 flex-wrap">
        {[
          { value: "", label: "Menunggu" },
          { value: "submitted", label: "Submitted" },
          { value: "revision", label: "Revisi" },
          { value: "approved", label: "Disetujui" },
          { value: "published", label: "Dipublikasi" },
          { value: "rejected", label: "Ditolak" },
        ].map((f) => (
          <Link
            key={f.value}
            href={f.value ? `/admin/submissions?status=${f.value}` : "/admin/submissions"}
          >
            <Badge
              variant={
                (!filterStatus && f.value === "") || filterStatus === f.value
                  ? "default"
                  : "outline"
              }
              className="cursor-pointer"
            >
              {f.label}
            </Badge>
          </Link>
        ))}
      </div>

      {submissions && submissions.length > 0 ? (
        <div className="grid gap-4">
          {submissions.map((work) => {
            const statusInfo = WORK_STATUSES.find((s) => s.value === work.status);
            const profile = work.profiles as { full_name: string; institution: string | null } | null;
            const category = work.categories as { name: string } | null;
            return (
              <Link key={work.id} href={`/admin/submissions/${work.id}`}>
                <Card className="transition-shadow hover:shadow-md">
                  <CardContent className="flex items-center justify-between p-6">
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-lg font-semibold">{work.title}</h3>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                        <span>oleh {profile?.full_name ?? "—"}</span>
                        {profile?.institution && (
                          <>
                            <span>•</span>
                            <span>{profile.institution}</span>
                          </>
                        )}
                        {category?.name && (
                          <Badge variant="outline" className="text-xs">{category.name}</Badge>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Disubmit:{" "}
                        {work.submitted_at
                          ? new Date(work.submitted_at).toLocaleDateString("id-ID", {
                              day: "numeric", month: "long", year: "numeric",
                            })
                          : "—"}
                      </p>
                    </div>
                    <Badge variant="secondary" className={statusInfo?.color}>
                      {statusInfo?.label ?? work.status}
                    </Badge>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="py-16 text-center">
            <p className="text-muted-foreground">Tidak ada submission yang cocok</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
