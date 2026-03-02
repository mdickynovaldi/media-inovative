import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { PublicFileViewer } from "@/components/features/works/public-file-viewer";
import { ShareLinkCard } from "@/components/features/works/share-link-card";
import { WORK_TYPES } from "@/lib/constants";
import {
  Calendar, User, Tag, BookOpen, ExternalLink,
  FileText, GraduationCap, Eye, ArrowLeft,
  Building, Award, Clock,
} from "lucide-react";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("works")
    .select("title, description")
    .eq("public_slug", slug)
    .eq("status", "published")
    .eq("is_public", true)
    .single();

  return {
    title: data ? `${data.title} — Cakrawala EduLab` : "Karya Tidak Ditemukan",
    description: data?.description ?? undefined,
  };
}

export default async function PublicWorkPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: work } = await supabase
    .from("works")
    .select(`
      *,
      profiles!works_user_id_fkey(full_name, institution, study_program, avatar_url, bio),
      categories(name),
      work_files(*),
      work_links(*),
      work_tags(tags(id, name))
    `)
    .eq("public_slug", slug)
    .eq("status", "published")
    .eq("is_public", true)
    .is("deleted_at", null)
    .single();

  if (!work) notFound();

  // Increment view count
  await supabase
    .from("works")
    .update({ view_count: (work.view_count || 0) + 1 })
    .eq("id", work.id);

  const workTypeInfo = WORK_TYPES.find((t) => t.value === work.work_type);
  const profile = work.profiles as {
    full_name: string; institution: string | null;
    study_program: string | null; avatar_url: string | null; bio: string | null;
  } | null;
  const category = work.categories as { name: string } | null;
  const files = work.work_files as { id: string; file_type: string; file_path: string; file_name: string; mime_type: string; file_size: number }[];
  const links = work.work_links as { id: string; url: string; label: string }[];
  const tags = (work.work_tags as { tags: { id: string; name: string } | null }[])
    .map((wt) => wt.tags).filter(Boolean) as { id: string; name: string }[];

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-primary" />
            <span className="font-bold">Cakrawala EduLab</span>
          </Link>
          <Button asChild variant="outline" size="sm">
            <Link href="/explore">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Jelajahi Karya
            </Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        {/* Title Section */}
        <div className="mb-8">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            {workTypeInfo && <Badge>{workTypeInfo.label}</Badge>}
            {category?.name && <Badge variant="outline">{category.name}</Badge>}
            <span className="flex items-center gap-1 text-sm text-muted-foreground">
              <Eye className="h-4 w-4" /> {work.view_count + 1} views
            </span>
            {work.published_at && (
              <span className="flex items-center gap-1 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                Dipublikasi {new Date(work.published_at).toLocaleDateString("id-ID", {
                  day: "numeric", month: "long", year: "numeric",
                })}
              </span>
            )}
          </div>
          <h1 className="text-4xl font-bold tracking-tight">{work.title}</h1>
        </div>

        {/* Share Link */}
        <div className="mb-8">
          <ShareLinkCard slug={slug} />
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            {work.description && (
              <Card>
                <CardHeader><CardTitle>Deskripsi</CardTitle></CardHeader>
                <CardContent>
                  <p className="whitespace-pre-wrap leading-relaxed">{work.description}</p>
                </CardContent>
              </Card>
            )}

            {work.abstract && (
              <Card>
                <CardHeader><CardTitle>Abstrak</CardTitle></CardHeader>
                <CardContent>
                  <p className="whitespace-pre-wrap leading-relaxed italic">{work.abstract}</p>
                </CardContent>
              </Card>
            )}

            {/* Document Preview Section */}
            {files.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold tracking-tight">Dokumen & File</h2>
                <PublicFileViewer files={files} />
              </div>
            )}

            {links.length > 0 && (
              <Card>
                <CardHeader><CardTitle>Link Terkait</CardTitle></CardHeader>
                <CardContent className="space-y-2">
                  {links.map((link) => (
                    <a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-accent">
                      <ExternalLink className="h-4 w-4 shrink-0" />
                      <div className="min-w-0">
                        <span className="font-medium text-sm">{link.label}</span>
                        <p className="truncate text-xs text-muted-foreground">{link.url}</p>
                      </div>
                    </a>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Author Card */}
            <Card>
              <CardHeader><CardTitle className="text-base">Penulis</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
                    {profile?.avatar_url ? (
                      <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <User className="h-5 w-5 text-primary" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium">{profile?.full_name ?? "—"}</p>
                    <p className="text-sm text-muted-foreground">
                      {[profile?.institution, profile?.study_program].filter(Boolean).join(" • ") || "—"}
                    </p>
                  </div>
                </div>
                {profile?.bio && (
                  <p className="text-sm text-muted-foreground border-t pt-3">{profile.bio}</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-base">Metadata</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-sm">
                {work.year && (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" /> Tahun: {work.year}
                  </div>
                )}
                {work.advisor && (
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" /> Pembimbing: {work.advisor}
                  </div>
                )}
                {work.affiliation && (
                  <div className="flex items-center gap-2">
                    <Building className="h-4 w-4 text-muted-foreground" /> Afiliasi: {work.affiliation}
                  </div>
                )}
                {work.doi && (
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-muted-foreground" />
                    <span>DOI: <a href={`https://doi.org/${work.doi}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">{work.doi}</a></span>
                  </div>
                )}
                {work.license && (
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4 text-muted-foreground" /> Lisensi: {work.license}
                  </div>
                )}
                {work.published_at && (
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    Dipublikasi: {new Date(work.published_at).toLocaleDateString("id-ID", {
                      day: "numeric", month: "long", year: "numeric",
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            {tags.length > 0 && (
              <Card>
                <CardHeader><CardTitle className="text-base">Tags</CardTitle></CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                  {tags.map((tag) => <Badge key={tag.id} variant="secondary">{tag.name}</Badge>)}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>

      <footer className="border-t py-6">
        <div className="mx-auto max-w-5xl px-4 text-center text-sm text-muted-foreground">
          <p>© 2026 Cakrawala EduLab. Platform arsip karya akademik.</p>
        </div>
      </footer>
    </div>
  );
}
