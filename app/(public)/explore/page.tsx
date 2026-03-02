import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GraduationCap, Eye, Calendar, Search } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Jelajahi Karya — Cakrawala EduLab",
  description: "Jelajahi karya akademik yang dipublikasikan",
};

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { q, category } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("works")
    .select(`
      id, title, description, work_type, public_slug, view_count, year, created_at,
      profiles!works_user_id_fkey(full_name, institution),
      categories(name, slug)
    `)
    .eq("status", "published")
    .eq("is_public", true)
    .is("deleted_at", null)
    .order("published_at", { ascending: false });

  if (q) {
    query = query.or(`title.ilike.%${q}%,description.ilike.%${q}%`);
  }

  if (category) {
    query = query.eq("categories.slug", category);
  }

  const { data: works } = await query.limit(40);

  // Fetch categories for filter
  const { data: categories } = await supabase
    .from("categories")
    .select("id, name, slug")
    .eq("is_active", true)
    .order("sort_order");

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-primary" />
            <span className="text-lg font-bold">Cakrawala EduLab</span>
          </Link>
          <div className="flex items-center gap-3">
            <Button asChild variant="outline" size="sm">
              <Link href="/login">Masuk</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/register">Daftar</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Jelajahi Karya Akademik</h1>
          <p className="text-muted-foreground">Temukan karya akademik dari peneliti dan mahasiswa</p>
        </div>

        {/* Search & Filters */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center">
          <form className="flex flex-1 gap-2" action="/explore">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                name="q"
                placeholder="Cari judul atau deskripsi..."
                defaultValue={q ?? ""}
                className="pl-10"
              />
            </div>
            <Button type="submit" variant="outline">Cari</Button>
          </form>

          <div className="flex gap-2 flex-wrap">
            <Link href="/explore">
              <Badge variant={!category ? "default" : "outline"} className="cursor-pointer">
                Semua
              </Badge>
            </Link>
            {categories?.map((cat) => (
              <Link key={cat.id} href={`/explore?category=${cat.slug}`}>
                <Badge variant={category === cat.slug ? "default" : "outline"} className="cursor-pointer">
                  {cat.name}
                </Badge>
              </Link>
            ))}
          </div>
        </div>

        {/* Works Grid */}
        {works && works.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {works.map((work) => {
              const profile = work.profiles as { full_name: string; institution: string | null } | null;
              const cat = work.categories as { name: string } | null;
              return (
                <Link
                  key={work.id}
                  href={work.public_slug ? `/p/works/${work.public_slug}` : "#"}
                >
                  <Card className="h-full transition-shadow hover:shadow-lg">
                    <CardContent className="flex h-full flex-col p-6">
                      <div className="mb-3 flex items-center gap-2">
                        {cat?.name && <Badge variant="outline" className="text-xs">{cat.name}</Badge>}
                        {work.year && (
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Calendar className="h-3 w-3" /> {work.year}
                          </span>
                        )}
                      </div>
                      <h3 className="line-clamp-2 font-semibold">{work.title}</h3>
                      {work.description && (
                        <p className="mt-2 line-clamp-3 text-sm text-muted-foreground flex-1">
                          {work.description}
                        </p>
                      )}
                      <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
                        <span>{profile?.full_name ?? "—"}</span>
                        <span className="flex items-center gap-1">
                          <Eye className="h-3 w-3" /> {work.view_count}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="py-16 text-center">
            <p className="text-lg text-muted-foreground">Tidak ada karya yang cocok</p>
          </div>
        )}
      </main>
    </div>
  );
}
