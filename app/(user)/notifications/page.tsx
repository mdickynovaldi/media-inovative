import { createClient, getUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bell, CheckCircle } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Notifikasi — Cakrawala EduLab" };

export default async function NotificationsPage() {
  const user = await getUser();
  if (!user) redirect("/login");

  const supabase = await createClient();
  const { data: notifications } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  // Mark all as read
  await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("user_id", user.id)
    .eq("is_read", false);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Notifikasi</h1>
        <p className="text-muted-foreground">Pemberitahuan terbaru untuk Anda</p>
      </div>

      {notifications && notifications.length > 0 ? (
        <div className="space-y-3">
          {notifications.map((notif) => (
            <Link key={notif.id} href={notif.link ?? "#"}>
              <Card className={`transition-shadow hover:shadow-md ${!notif.is_read ? "border-primary/30 bg-primary/5" : ""}`}>
                <CardContent className="flex items-start gap-3 p-4">
                  <div className="mt-0.5 rounded-full bg-primary/10 p-2">
                    <Bell className="h-4 w-4 text-primary" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{notif.title}</p>
                    {notif.message && (
                      <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{notif.message}</p>
                    )}
                    <p className="mt-1 text-xs text-muted-foreground">
                      {new Date(notif.created_at).toLocaleString("id-ID")}
                    </p>
                  </div>
                  {!notif.is_read && <Badge className="shrink-0">Baru</Badge>}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-16 text-center">
            <CheckCircle className="mx-auto h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-semibold">Tidak Ada Notifikasi</h3>
            <p className="text-sm text-muted-foreground">Semua notifikasi Anda sudah terbaca.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
