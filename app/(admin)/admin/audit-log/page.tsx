import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Audit Log — Admin — Cakrawala EduLab" };

export default async function AuditLogPage() {
  const supabase = await createClient();
  const { data: logs } = await supabase
    .from("audit_logs")
    .select("*, profiles!audit_logs_actor_id_fkey(full_name)")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Audit Log</h1>
        <p className="text-muted-foreground">Riwayat aktivitas admin di platform</p>
      </div>
      <div className="space-y-3">
        {logs?.map((log) => (
          <Card key={log.id}>
            <CardContent className="flex items-center justify-between p-4">
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{log.action}</Badge>
                  <Badge variant="secondary" className="text-xs">{log.entity_type}</Badge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  oleh {(log.profiles as { full_name: string } | null)?.full_name ?? "Sistem"} •{" "}
                  {new Date(log.created_at).toLocaleString("id-ID")}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
        {(!logs || logs.length === 0) && (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Belum ada log aktivitas
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
