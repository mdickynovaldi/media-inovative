import { getUserProfile } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { Bell } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export async function Header() {
  const profile = await getUserProfile();

  return (
    <header className="flex h-16 items-center justify-between border-b bg-background px-6">
      <div>
        <h2 className="text-sm text-muted-foreground">
          Selamat datang,{" "}
          <span className="font-medium text-foreground">
            {profile?.full_name || "Pengguna"}
          </span>
        </h2>
      </div>

      <div className="flex items-center gap-4">
        <Link
          href="/notifications"
          className="relative rounded-lg p-2 transition-colors hover:bg-accent"
          aria-label="Notifikasi"
        >
          <Bell className="h-5 w-5" />
        </Link>

        <div className="flex items-center gap-2">
          {profile?.avatar_url ? (
            <div className="relative h-8 w-8 overflow-hidden rounded-full">
              <Image
                src={profile.avatar_url}
                alt={profile.full_name || "Avatar"}
                fill
                className="object-cover"
                sizes="32px"
              />
            </div>
          ) : (
            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-sm font-medium text-primary">
                {profile?.full_name?.charAt(0)?.toUpperCase() || "U"}
              </span>
            </div>
          )}
          <div className="hidden sm:block">
            <p className="text-sm font-medium">{profile?.full_name || "Pengguna"}</p>
            <Badge variant="secondary" className="text-xs">
              {profile?.role === "admin" ? "Admin" : "User"}
            </Badge>
          </div>
        </div>
      </div>
    </header>
  );
}
