import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Users, CheckCircle, Clock, AlertTriangle } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Dashboard — Cakrawala EduLab",
  description: "Dashboard administrasi Cakrawala EduLab",
};

export default async function AdminDashboard() {
  const supabase = await createClient();

  // Fetch statistics
  const [
    { count: totalWorks },
    { count: pendingSubmissions },
    { count: publishedWorks },
    { count: totalUsers },
    { count: rejectedWorks },
  ] = await Promise.all([
    supabase.from("works").select("*", { count: "exact", head: true }).is("deleted_at", null),
    supabase.from("works").select("*", { count: "exact", head: true }).eq("status", "submitted").is("deleted_at", null),
    supabase.from("works").select("*", { count: "exact", head: true }).eq("status", "published").is("deleted_at", null),
    supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "user").is("deleted_at", null),
    supabase.from("works").select("*", { count: "exact", head: true }).eq("status", "rejected").is("deleted_at", null),
  ]);

  // Fetch recent submissions
  const { data: recentSubmissions } = await supabase
    .from("works")
    .select(`
      id, title, status, created_at, submitted_at,
      profiles!works_user_id_fkey ( full_name )
    `)
    .eq("status", "submitted")
    .is("deleted_at", null)
    .order("submitted_at", { ascending: false })
    .limit(5);

  const stats = [
    { label: "Total Karya", value: totalWorks ?? 0, icon: FileText, color: "text-blue-600" },
    { label: "Menunggu Review", value: pendingSubmissions ?? 0, icon: Clock, color: "text-yellow-600" },
    { label: "Dipublikasi", value: publishedWorks ?? 0, icon: CheckCircle, color: "text-green-600" },
    { label: "Total Pengguna", value: totalUsers ?? 0, icon: Users, color: "text-purple-600" },
    { label: "Ditolak", value: rejectedWorks ?? 0, icon: AlertTriangle, color: "text-red-600" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Ringkasan platform dan submission yang perlu ditinjau
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.label}
              </CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} aria-hidden="true" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Submissions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-yellow-600" aria-hidden="true" />
            Submission Terbaru
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentSubmissions && recentSubmissions.length > 0 ? (
            <div className="space-y-3">
              {recentSubmissions.map((work) => (
                <a
                  key={work.id}
                  href={`/admin/submissions/${work.id}`}
                  className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-accent/50"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{work.title}</p>
                    <p className="text-sm text-muted-foreground">
                      oleh {(work.profiles as { full_name: string } | null)?.full_name ?? "Pengguna"} •{" "}
                      {work.submitted_at
                        ? new Date(work.submitted_at).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })
                        : "Tanggal tidak diketahui"}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center">
              <CheckCircle className="mx-auto h-12 w-12 text-green-500/50" aria-hidden="true" />
              <h3 className="mt-4 text-lg font-semibold">Semua Sudah Ditinjau</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Tidak ada submission yang menunggu review saat ini.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
