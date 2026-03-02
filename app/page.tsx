import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, FileText, Globe, Shield, ArrowRight } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cakrawala EduLab — Platform Arsip Karya Akademik",
  description:
    "Platform untuk mengumpulkan, mendokumentasikan, dan mempublikasikan karya akademik, media pembelajaran, dan portfolio peneliti.",
};

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-primary" aria-hidden="true" />
            <span className="text-lg font-bold">Cakrawala EduLab</span>
          </div>
          <div className="flex items-center gap-3">
            <Button asChild variant="ghost">
              <Link href="/explore">Jelajahi Karya</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/login">Masuk</Link>
            </Button>
            <Button asChild>
              <Link href="/register">Daftar</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="secondary" className="mb-4">
              Platform Karya Akademik
            </Badge>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Arsipkan & Showcase{" "}
              <span className="text-primary">Karya Akademik</span> Anda
            </h1>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              Platform untuk mengumpulkan, mendokumentasikan, dan mempublikasikan
              karya akademik, media pembelajaran, dan portfolio peneliti. Dikelola
              dengan standar akademik yang ketat dan aman.
            </p>
            <div className="mt-10 flex items-center justify-center gap-4">
              <Button asChild size="lg">
                <Link href="/register">
                  Mulai Gratis
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/explore">Jelajahi Karya</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="border-t bg-muted/30 py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight">
                Fitur Unggulan
              </h2>
              <p className="mt-4 text-muted-foreground">
                Semua yang Anda butuhkan untuk mengelola karya akademik
              </p>
            </div>

            <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  icon: FileText,
                  title: "Upload & Dokumentasi",
                  description:
                    "Unggah jurnal, modul, skripsi, tesis, media pembelajaran dalam format PDF atau link.",
                },
                {
                  icon: Globe,
                  title: "Publikasi & Sharing",
                  description:
                    "Bagikan karya Anda ke publik dengan link yang aman. Preview PDF langsung di browser.",
                },
                {
                  icon: Shield,
                  title: "Review & Moderasi",
                  description:
                    "Sistem moderasi oleh admin dengan feedback terstruktur. Karya dipublikasi setelah disetujui.",
                },
                {
                  icon: GraduationCap,
                  title: "Profil Akademik",
                  description:
                    "Bangun profil akademik lengkap dengan biodata, CV, portfolio, dan link ke ORCID/Scholar.",
                },
                {
                  title: "Proteksi Hak Cipta",
                  icon: Shield,
                  description:
                    "Upload dokumen HKI/hak cipta untuk setiap karya. File disimpan dengan aman dan terenkripsi.",
                },
                {
                  title: "Pencarian & Filter",
                  icon: FileText,
                  description:
                    "Cari karya berdasarkan judul, kategori, tag, tahun, dan penulis dengan cepat.",
                },
              ].map((feature) => (
                <div
                  key={feature.title}
                  className="group rounded-xl border bg-card p-6 transition-shadow hover:shadow-lg"
                >
                  <div className="mb-4 inline-flex rounded-lg bg-primary/10 p-3">
                    <feature.icon className="h-6 w-6 text-primary" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-semibold">{feature.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="mx-auto max-w-7xl px-4 text-center text-sm text-muted-foreground sm:px-6 lg:px-8">
          <p>© 2026 Cakrawala EduLab. Platform arsip karya akademik.</p>
        </div>
      </footer>
    </div>
  );
}
