import { createClient, getUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PlusCircle, FileText } from "lucide-react";
import { WORK_STATUSES } from "@/lib/constants";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Karya Saya — Cakrawala EduLab",
  description: "Daftar karya akademik Anda",
};

export default async function WorksPage() {
  const user = await getUser();
  if (!user) redirect("/login");

  const supabase = await createClient();
  const { data: works } = await supabase
    .from("works")
    .select("id, title, description, work_type, status, is_public, created_at, updated_at, categories(name)")
    .eq("user_id", user.id)
    .is("deleted_at", null)
    .order("updated_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Karya Saya</h1>
          <p className="text-muted-foreground">Kelola semua karya akademik Anda</p>
        </div>
        <Button asChild>
          <Link href="/works/new">
            <PlusCircle className="mr-2 h-4 w-4" />
            Buat Karya Baru
          </Link>
        </Button>
      </div>

      {works && works.length > 0 ? (
        <div className="grid gap-4">
          {works.map((work) => {
            const statusInfo = WORK_STATUSES.find((s) => s.value === work.status);
            return (
              <Link key={work.id} href={`/works/${work.id}`}>
                <Card className="transition-shadow hover:shadow-md">
                  <CardContent className="flex items-center justify-between p-6">
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-lg font-semibold">{work.title}</h3>
                      <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                        {(work.categories as { name: string } | null)?.name && (
                          <Badge variant="outline" className="text-xs">
                            {(work.categories as { name: string }).name}
                          </Badge>
                        )}
                        <span>•</span>
                        <span>
                          {new Date(work.updated_at).toLocaleDateString("id-ID", {
                            day: "numeric", month: "short", year: "numeric",
                          })}
                        </span>
                      </div>
                      {work.description && (
                        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                          {work.description}
                        </p>
                      )}
                    </div>
                    <div className="ml-4 flex flex-col items-end gap-2">
                      <Badge variant="secondary" className={statusInfo?.color}>
                        {statusInfo?.label ?? work.status}
                      </Badge>
                      {work.is_public && (
                        <Badge variant="outline" className="text-xs">Publik</Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="py-16 text-center">
            <FileText className="mx-auto h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-semibold">Belum Ada Karya</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Mulai buat karya akademik pertama Anda.
            </p>
            <Button asChild className="mt-4">
              <Link href="/works/new">
                <PlusCircle className="mr-2 h-4 w-4" />
                Buat Karya Pertama
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
