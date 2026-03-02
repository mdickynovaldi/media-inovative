"use client";

import { useState } from "react";
import { updateProfileAction, uploadAvatarAction, uploadCvAction } from "@/lib/actions/profile";
import type { Profile } from "@/lib/types/database";
import { ACADEMIC_LEVELS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  AlertCircle, CheckCircle, Loader2, Upload, User,
  Globe, GraduationCap, BookOpen,
} from "lucide-react";
import { toast } from "sonner";

interface ProfileFormProps {
  profile: Profile;
}

export function ProfileForm({ profile }: ProfileFormProps) {
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingCv, setUploadingCv] = useState(false);

  async function handleSubmit(formData: FormData) {
    setSaving(true);
    const result = await updateProfileAction(formData);
    setSaving(false);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Profil berhasil disimpan");
    }
  }

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Client-side validation
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Format tidak didukung. Gunakan JPEG, PNG, WebP, atau GIF.");
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error(`Ukuran file terlalu besar. Maksimal 5MB, file Anda ${(file.size / (1024 * 1024)).toFixed(1)}MB`);
      e.target.value = "";
      return;
    }

    setUploadingAvatar(true);
    const fd = new FormData();
    fd.append("file", file);
    const result = await uploadAvatarAction(fd);
    setUploadingAvatar(false);
    if (result.error) toast.error(result.error);
    else toast.success("Foto profil berhasil diperbarui");
  }

  async function handleCvUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Client-side validation
    if (file.type !== "application/pdf") {
      toast.error("CV harus berformat PDF.");
      e.target.value = "";
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error(`Ukuran file terlalu besar. Maksimal 10MB, file Anda ${(file.size / (1024 * 1024)).toFixed(1)}MB`);
      e.target.value = "";
      return;
    }

    setUploadingCv(true);
    const fd = new FormData();
    fd.append("file", file);
    const result = await uploadCvAction(fd);
    setUploadingCv(false);
    if (result.error) toast.error(result.error);
    else toast.success("CV berhasil diunggah");
  }

  return (
    <div className="space-y-6">
      {/* Avatar Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Foto Profil
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-center gap-6">
          <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
            {profile.avatar_url ? (
              <img src={profile.avatar_url} alt="Avatar" className="h-full w-full object-cover" />
            ) : (
              <User className="h-8 w-8 text-primary" />
            )}
          </div>
          <div>
            <Label htmlFor="avatar-upload" className="cursor-pointer">
              <div className="flex items-center gap-2 rounded-lg border px-4 py-2 transition-colors hover:bg-accent">
                {uploadingAvatar ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                {uploadingAvatar ? "Mengunggah..." : "Ganti Foto"}
              </div>
            </Label>
            <input
              id="avatar-upload"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={handleAvatarUpload}
              aria-label="Upload foto profil"
            />
            <p className="mt-1 text-xs text-muted-foreground">JPEG, PNG, WebP, GIF. Maks 5MB.</p>
          </div>
        </CardContent>
      </Card>

      {/* Profile Form */}
      <form action={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5" />
              Informasi Akademik
            </CardTitle>
            <CardDescription>Lengkapi profil akademik Anda</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="full_name">Nama Lengkap *</Label>
                <Input
                  id="full_name" name="full_name" required
                  defaultValue={profile.full_name}
                  placeholder="Dr. Ahmad Fauzi, M.Kom"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Akademik</Label>
                <Input
                  id="email" name="email" type="email"
                  defaultValue={profile.email ?? ""}
                  placeholder="nama@univ.ac.id"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">Bio Singkat</Label>
              <textarea
                id="bio" name="bio" rows={3}
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                defaultValue={profile.bio ?? ""}
                placeholder="Ceritakan singkat tentang diri Anda..."
                maxLength={500}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="institution">Institusi</Label>
                <Input
                  id="institution" name="institution"
                  defaultValue={profile.institution ?? ""}
                  placeholder="Universitas..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="study_program">Program Studi</Label>
                <Input
                  id="study_program" name="study_program"
                  defaultValue={profile.study_program ?? ""}
                  placeholder="Teknik Informatika"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="academic_level">Jenjang</Label>
                <select
                  id="academic_level" name="academic_level"
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  defaultValue={profile.academic_level ?? ""}
                >
                  <option value="">Pilih jenjang</option>
                  {ACADEMIC_LEVELS.map((level) => (
                    <option key={level.value} value={level.value}>
                      {level.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="research_interests">Minat Riset / Bidang Keahlian</Label>
              <Input
                id="research_interests" name="research_interests"
                defaultValue={profile.research_interests ?? ""}
                placeholder="Machine Learning, NLP, Computer Vision"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Link Profesional
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="linkedin_url">LinkedIn</Label>
                <Input
                  id="linkedin_url" name="linkedin_url" type="url"
                  defaultValue={profile.linkedin_url ?? ""}
                  placeholder="https://linkedin.com/in/..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="orcid_url">ORCID</Label>
                <Input
                  id="orcid_url" name="orcid_url" type="url"
                  defaultValue={profile.orcid_url ?? ""}
                  placeholder="https://orcid.org/0000-..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="google_scholar_url">Google Scholar</Label>
                <Input
                  id="google_scholar_url" name="google_scholar_url" type="url"
                  defaultValue={profile.google_scholar_url ?? ""}
                  placeholder="https://scholar.google.com/..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sinta_url">SINTA</Label>
                <Input
                  id="sinta_url" name="sinta_url" type="url"
                  defaultValue={profile.sinta_url ?? ""}
                  placeholder="https://sinta.kemdikbud.go.id/..."
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              CV & Visibilitas
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <Label htmlFor="cv-upload" className="cursor-pointer">
                <div className="flex items-center gap-2 rounded-lg border px-4 py-2 transition-colors hover:bg-accent">
                  {uploadingCv ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                  {uploadingCv ? "Mengunggah..." : "Upload CV (PDF)"}
                </div>
              </Label>
              <input
                id="cv-upload"
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={handleCvUpload}
                aria-label="Upload CV"
              />
              {profile.cv_file_path && (
                <Badge variant="secondary">
                  <CheckCircle className="mr-1 h-3 w-3" />
                  CV sudah diunggah
                </Badge>
              )}
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="is_public">Profil Publik</Label>
                <p className="text-sm text-muted-foreground">
                  Jika diaktifkan, profil Anda dapat dilihat oleh siapa saja
                </p>
              </div>
              <input
                id="is_public" name="is_public" type="checkbox"
                value="true"
                defaultChecked={profile.is_public}
                className="h-5 w-5 rounded border-gray-300"
              />
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 flex justify-end">
          <Button type="submit" disabled={saving} size="lg">
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Menyimpan...
              </>
            ) : (
              "Simpan Profil"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
