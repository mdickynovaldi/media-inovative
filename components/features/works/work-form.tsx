"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createWorkAction, updateWorkAction } from "@/lib/actions/works";
import type { Work, Category } from "@/lib/types/database";
import { WORK_TYPES } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";

interface WorkFormProps {
  work?: Work;
  categories: Category[];
}

export function WorkForm({ work, categories }: WorkFormProps) {
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  const isEditing = !!work;

  async function handleSubmit(formData: FormData) {
    setSaving(true);
    const result = isEditing
      ? await updateWorkAction(work!.id, formData)
      : await createWorkAction(formData);
    setSaving(false);

    if (result.error) {
      toast.error(result.error);
    } else if (isEditing) {
      toast.success("Karya berhasil diperbarui");
    }
    // createWorkAction redirects on success
  }

  return (
    <form action={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Informasi Karya</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Judul Karya *</Label>
            <Input
              id="title" name="title" required minLength={3} maxLength={255}
              defaultValue={work?.title ?? ""}
              placeholder="Masukkan judul karya..."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="work_type">Jenis Karya *</Label>
              <select
                id="work_type" name="work_type" required
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                defaultValue={work?.work_type ?? "lainnya"}
              >
                {WORK_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="category_id">Kategori</Label>
              <select
                id="category_id" name="category_id"
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                defaultValue={work?.category_id ?? ""}
              >
                <option value="">Pilih kategori</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Deskripsi</Label>
            <textarea
              id="description" name="description" rows={4}
              className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              defaultValue={work?.description ?? ""}
              placeholder="Jelaskan karya Anda secara singkat..."
              maxLength={2000}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="abstract">Abstrak</Label>
            <textarea
              id="abstract" name="abstract" rows={4}
              className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              defaultValue={work?.abstract ?? ""}
              placeholder="Abstrak penelitian atau ringkasan karya..."
              maxLength={3000}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Metadata Akademik</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="year">Tahun</Label>
              <Input
                id="year" name="year" type="number"
                min={1990} max={2030}
                defaultValue={work?.year ?? new Date().getFullYear()}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="doi">DOI</Label>
              <Input
                id="doi" name="doi"
                defaultValue={work?.doi ?? ""}
                placeholder="10.1234/example"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="advisor">Pembimbing</Label>
              <Input
                id="advisor" name="advisor"
                defaultValue={work?.advisor ?? ""}
                placeholder="Prof. Dr. ..."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="affiliation">Afiliasi</Label>
              <Input
                id="affiliation" name="affiliation"
                defaultValue={work?.affiliation ?? ""}
                placeholder="Lab / Departemen / Universitas"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="license">Lisensi</Label>
            <Input
              id="license" name="license"
              defaultValue={work?.license ?? ""}
              placeholder="CC BY 4.0, MIT, dll."
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div>
              <Label htmlFor="is_public">Akses Publik</Label>
              <p className="text-sm text-muted-foreground">
                Jika diaktifkan, karya ini dapat diakses publik setelah disetujui
              </p>
            </div>
            <input
              id="is_public" name="is_public" type="checkbox"
              value="true"
              defaultChecked={work?.is_public ?? false}
              className="h-5 w-5 rounded border-gray-300"
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Batal
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Menyimpan...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              {isEditing ? "Simpan Perubahan" : "Buat Karya"}
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
