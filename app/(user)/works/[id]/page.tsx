import { createClient, getUser } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { FileUploadSection } from "@/components/features/works/file-upload-section";
import { LinkSection } from "@/components/features/works/link-section";
import { WorkStatusActions } from "@/components/features/works/work-status-actions";
import { ShareLinkCard } from "@/components/features/works/share-link-card";
import { WORK_STATUSES, WORK_TYPES } from "@/lib/constants";
import {
  Edit, ExternalLink, Calendar, Tag, User, BookOpen,
  Globe, Lock,
} from "lucide-react";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();
  const { data: work } = await supabase.from("works").select("title").eq("id", id).single();
  return { title: `${work?.title ?? "Karya"} — Cakrawala EduLab` };
}

export default async function WorkDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getUser();
  if (!user) redirect("/login");

  const supabase = await createClient();

  const { data: work } = await supabase
    .from("works")
    .select(`
      *,
      categories(name, slug),
      work_files(*),
      work_links(*),
      work_tags(tags(id, name))
    `)
    .eq("id", id)
    .eq("user_id", user.id)
    .is("deleted_at", null)
    .single();

  if (!work) notFound();

  const statusInfo = WORK_STATUSES.find((s) => s.value === work.status);
  const workTypeInfo = WORK_TYPES.find((t) => t.value === work.work_type);

  // Fetch review logs
  const { data: reviewLogs } = await supabase
    .from("review_logs")
    .select("*, profiles!review_logs_reviewer_id_fkey(full_name)")
    .eq("work_id", id)
    .order("created_at", { ascending: false });

  const files = (work.work_files ?? []) as typeof work.work_files;
  const links = (work.work_links ?? []) as typeof work.work_links;
  const tags = (work.work_tags ?? []).map((wt: { tags: { id: string; name: string } | null }) => wt.tags).filter((t): t is { id: string; name: string } => t !== null);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="secondary" className={statusInfo?.color}>
              {statusInfo?.label ?? work.status}
            </Badge>
            {work.is_public ? (
              <Badge variant="outline" className="gap-1">
                <Globe className="h-3 w-3" /> Publik
              </Badge>
            ) : (
              <Badge variant="outline" className="gap-1">
                <Lock className="h-3 w-3" /> Privat
              </Badge>
            )}
          </div>
          <h1 className="text-3xl font-bold tracking-tight">{work.title}</h1>
          {workTypeInfo && (
            <p className="mt-1 text-muted-foreground">{workTypeInfo.label}</p>
          )}
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href={`/works/${id}/edit`}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Link>
          </Button>
        </div>
      </div>

      {/* Public Share Link */}
      {work.is_public && work.public_slug && work.status === "published" && (
        <ShareLinkCard slug={work.public_slug} />
      )}

      {/* Status Actions */}
      <WorkStatusActions workId={work.id} status={work.status} />

      {/* Details */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {work.description && (
            <Card>
              <CardHeader><CardTitle>Deskripsi</CardTitle></CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-sm leading-relaxed">{work.description}</p>
              </CardContent>
            </Card>
          )}

          {work.abstract && (
            <Card>
              <CardHeader><CardTitle>Abstrak</CardTitle></CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-sm leading-relaxed italic">{work.abstract}</p>
              </CardContent>
            </Card>
          )}

          {/* Links */}
          <LinkSection workId={id} links={links} />

          {/* Files */}
          <FileUploadSection
            workId={id} files={files} fileType="pdf"
            title="Dokumen PDF" description="Jurnal, modul, laporan, atau dokumen utama."
            accept="application/pdf" maxSizeMb={20}
          />
          <FileUploadSection
            workId={id} files={files} fileType="poster"
            title="Poster / Gambar" description="Poster akademik atau gambar cover."
            accept="image/jpeg,image/png,image/webp" maxSizeMb={5}
          />
          <FileUploadSection
            workId={id} files={files} fileType="hki"
            title="Dokumen HKI / Hak Cipta" description="Sertifikat HKI atau dokumen hak cipta."
            accept="application/pdf,image/jpeg,image/png" maxSizeMb={20}
          />
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Metadata</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              {(work.categories as { name: string } | null)?.name && (
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4 text-muted-foreground" />
                  <span>Kategori: {(work.categories as { name: string }).name}</span>
                </div>
              )}
              {work.year && (
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>Tahun: {work.year}</span>
                </div>
              )}
              {work.advisor && (
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span>Pembimbing: {work.advisor}</span>
                </div>
              )}
              {work.doi && (
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                  <span>DOI: {work.doi}</span>
                </div>
              )}
              {work.license && (
                <div>Lisensi: {work.license}</div>
              )}
              {work.affiliation && (
                <div>Afiliasi: {work.affiliation}</div>
              )}
            </CardContent>
          </Card>

          {tags.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base">Tags</CardTitle></CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {tags.map((tag: { id: string; name: string }) => (
                  <Badge key={tag.id} variant="secondary">{tag.name}</Badge>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Review History */}
          {reviewLogs && reviewLogs.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base">Riwayat Review</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {reviewLogs.map((log) => {
                  const newStatusInfo = WORK_STATUSES.find((s) => s.value === log.new_status);
                  return (
                    <div key={log.id} className="rounded-lg border p-3 space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className={`text-xs ${newStatusInfo?.color ?? ""}`}>
                          {newStatusInfo?.label ?? log.new_status}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {new Date(log.created_at).toLocaleDateString("id-ID", {
                            day: "numeric", month: "short", year: "numeric",
                          })}
                        </span>
                      </div>
                      {log.feedback && (
                        <p className="text-sm text-muted-foreground">{log.feedback}</p>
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
