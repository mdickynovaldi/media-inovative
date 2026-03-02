import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Akses Ditolak — Cakrawala EduLab",
  description: "Anda tidak memiliki akses ke halaman ini",
};

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-4 text-center">
      <div className="rounded-full bg-destructive/10 p-4">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="48"
          height="48"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-destructive"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="m4.9 4.9 14.2 14.2" />
        </svg>
      </div>
      <h1 className="text-3xl font-bold tracking-tight">Akses Ditolak</h1>
      <p className="max-w-md text-muted-foreground">
        Anda tidak memiliki izin untuk mengakses halaman ini. Jika Anda yakin ini kesalahan,
        silakan hubungi administrator.
      </p>
      <div className="flex gap-3">
        <Button asChild variant="outline">
          <Link href="/">Kembali ke Beranda</Link>
        </Button>
        <Button asChild>
          <Link href="/login">Masuk</Link>
        </Button>
      </div>
    </div>
  );
}
