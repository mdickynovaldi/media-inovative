import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ReviewForm } from "@/components/features/admin/review-form";
import { AdminFileViewer } from "@/components/features/admin/admin-file-viewer";
import { WORK_STATUSES, WORK_TYPES } from "@/lib/constants";
import { Calendar, User, Tag, BookOpen, ExternalLink } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Review Detail — Admin — Cakrawala EduLab" };

export default async function AdminSubmissionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: work } = await supabase
    .from("works")
    .select(`
      *,
      profiles!works_user_id_fkey(full_name, institution, study_program, email),
      categories(name),
      work_files(*),
      work_links(*),
      work_tags(tags(id, name))
    `)
    .eq("id", id)
    .single();

  if (!work) notFound();

  const statusInfo = WORK_STATUSES.find((s) => s.value === work.status);
  const workTypeInfo = WORK_TYPES.find((t) => t.value === work.work_type);
  const profile = work.profiles as { full_name: string; institution: string | null; study_program: string | null; email: string | null } | null;
  const category = work.categories as { name: string } | null;
  const files = work.work_files as { id: string; file_type: string; file_path: string; file_name: string; mime_type: string; file_size: number }[];
  const links = work.work_links as { id: string; url: string; label: string }[];
  const tags = (work.work_tags as { tags: { id: string; name: string } | null }[])
    .map((wt) => wt.tags).filter(Boolean) as { id: string; name: string }[];

  // Fetch review history
  const { data: reviewLogs } = await supabase
    .from("review_logs")
    .select("*, profiles!review_logs_reviewer_id_fkey(full_name)")
    .eq("work_id", id)
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Badge variant="secondary" className={statusInfo?.color}>
            {statusInfo?.label ?? work.status}
          </Badge>
          {workTypeInfo && <Badge variant="outline">{workTypeInfo.label}</Badge>}
        </div>
        <h1 className="text-3xl font-bold tracking-tight">{work.title}</h1>
      </div>

      {/* Author Info */}
      <Card>
        <CardContent className="flex items-center gap-4 p-4">
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
            <User className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="font-medium">{profile?.full_name ?? "—"}</p>
            <p className="text-sm text-muted-foreground">
              {[profile?.institution, profile?.study_program].filter(Boolean).join(" • ") || "—"}
            </p>
            {profile?.email && (
              <p className="text-xs text-muted-foreground">{profile.email}</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Review Form */}
      <ReviewForm workId={id} currentStatus={work.status} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {work.description && (
            <Card>
              <CardHeader><CardTitle>Deskripsi</CardTitle></CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-sm">{work.description}</p>
              </CardContent>
            </Card>
          )}

          {work.abstract && (
            <Card>
              <CardHeader><CardTitle>Abstrak</CardTitle></CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-sm italic">{work.abstract}</p>
              </CardContent>
            </Card>
          )}

          {links.length > 0 && (
            <Card>
              <CardHeader><CardTitle>Link</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {links.map((link) => (
                  <a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-2 rounded-lg border p-3 hover:bg-accent">
                    <ExternalLink className="h-4 w-4" />
                    <div>
                      <p className="text-sm font-medium">{link.label}</p>
                      <p className="truncate text-xs text-muted-foreground">{link.url}</p>
                    </div>
                  </a>
                ))}
              </CardContent>
            </Card>
          )}

          {/* File Preview & Download */}
          <AdminFileViewer files={files} />
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Metadata</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              {category?.name && (
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4 text-muted-foreground" />
                  {category.name}
                </div>
              )}
              {work.year && (
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  {work.year}
                </div>
              )}
              {work.advisor && <div>Pembimbing: {work.advisor}</div>}
              {work.doi && <div>DOI: {work.doi}</div>}
              {work.license && <div>Lisensi: {work.license}</div>}
              {work.affiliation && <div>Afiliasi: {work.affiliation}</div>}
            </CardContent>
          </Card>

          {tags.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base">Tags</CardTitle></CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <Badge key={tag.id} variant="secondary">{tag.name}</Badge>
                ))}
              </CardContent>
            </Card>
          )}

          {reviewLogs && reviewLogs.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base">Riwayat Review</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {reviewLogs.map((log) => {
                  const ns = WORK_STATUSES.find((s) => s.value === log.new_status);
                  return (
                    <div key={log.id} className="rounded-lg border p-3 space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className={`text-xs ${ns?.color ?? ""}`}>
                          {ns?.label ?? log.new_status}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {new Date(log.created_at).toLocaleDateString("id-ID")}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        oleh {(log.profiles as { full_name: string } | null)?.full_name ?? "Admin"}
                      </p>
                      {log.feedback && (
                        <p className="text-sm">{log.feedback}</p>
                      )}
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
