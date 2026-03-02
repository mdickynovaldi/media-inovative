import { createClient } from "@/lib/supabase/server";
import { getUser } from "@/lib/supabase/server";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileText, Eye, CheckCircle, Clock, PlusCircle } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";
import { WORK_STATUSES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Dashboard — Cakrawala EduLab",
  description: "Dashboard pengguna Cakrawala EduLab",
};

export default async function UserDashboard() {
  const user = await getUser();
  if (!user) return null;

  const supabase = await createClient();

  // Fetch user's work statistics
  const { data: works } = await supabase
    .from("works")
    .select("id, status, view_count, is_public")
    .eq("user_id", user.id)
    .is("deleted_at", null);

  const totalWorks = works?.length ?? 0;
  const publishedWorks = works?.filter((w) => w.status === "published").length ?? 0;
  const pendingWorks = works?.filter((w) => w.status === "submitted").length ?? 0;
  const totalViews = works?.reduce((sum, w) => sum + (w.view_count || 0), 0) ?? 0;

  // Fetch recent works
  const { data: recentWorks } = await supabase
    .from("works")
    .select("id, title, status, work_type, created_at, updated_at")
    .eq("user_id", user.id)
    .is("deleted_at", null)
    .order("updated_at", { ascending: false })
    .limit(5);

  const stats = [
    { label: "Total Karya", value: totalWorks, icon: FileText, color: "text-blue-600" },
    { label: "Dipublikasi", value: publishedWorks, icon: CheckCircle, color: "text-green-600" },
    { label: "Menunggu Review", value: pendingWorks, icon: Clock, color: "text-yellow-600" },
    { label: "Total Views", value: totalViews, icon: Eye, color: "text-purple-600" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Ringkasan karya dan aktivitas Anda
          </p>
        </div>
        <Button asChild>
          <Link href="/works/new">
            <PlusCircle className="mr-2 h-4 w-4" />
            Buat Karya Baru
          </Link>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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

      {/* Recent Works */}
      <Card>
        <CardHeader>
          <CardTitle>Karya Terbaru</CardTitle>
          <CardDescription>Daftar karya yang terakhir diperbarui</CardDescription>
        </CardHeader>
        <CardContent>
          {recentWorks && recentWorks.length > 0 ? (
            <div className="space-y-3">
              {recentWorks.map((work) => {
                const statusInfo = WORK_STATUSES.find((s) => s.value === work.status);
                return (
                  <Link
                    key={work.id}
                    href={`/works/${work.id}`}
                    className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-accent/50"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{work.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(work.updated_at).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <Badge variant="secondary" className={statusInfo?.color}>
                      {statusInfo?.label ?? work.status}
                    </Badge>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="py-8 text-center">
              <FileText className="mx-auto h-12 w-12 text-muted-foreground/50" aria-hidden="true" />
              <h3 className="mt-4 text-lg font-semibold">Belum Ada Karya</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Mulai unggah karya akademik Anda untuk ditampilkan di sini.
              </p>
              <Button asChild className="mt-4">
                <Link href="/works/new">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Buat Karya Pertama
                </Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
