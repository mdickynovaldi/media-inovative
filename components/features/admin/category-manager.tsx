"use client";

import { useState } from "react";
import { createCategoryAction, updateCategoryAction, deleteCategoryAction } from "@/lib/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Plus, Edit2, Trash2, Loader2, Save, X, Tags,
} from "lucide-react";
import { toast } from "sonner";
import type { Category } from "@/lib/types/database";

interface CategoryManagerProps {
  categories: Category[];
}

export function CategoryManager({ categories }: CategoryManagerProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleAdd(formData: FormData) {
    setAdding(true);
    const result = await createCategoryAction(formData);
    setAdding(false);

    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Kategori berhasil ditambahkan");
      setShowAddForm(false);
    }
  }

  async function handleEdit(id: string) {
    setSaving(true);
    const fd = new FormData();
    fd.set("name", editName);
    fd.set("description", editDescription);
    const result = await updateCategoryAction(id, fd);
    setSaving(false);

    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Kategori berhasil diperbarui");
      setEditingId(null);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    const result = await deleteCategoryAction(id);
    setDeletingId(null);

    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Kategori berhasil dinonaktifkan");
    }
  }

  function startEdit(cat: Category) {
    setEditingId(cat.id);
    setEditName(cat.name);
    setEditDescription(cat.description ?? "");
  }

  return (
    <div className="space-y-4">
      {/* Add Button */}
      {!showAddForm ? (
        <Button onClick={() => setShowAddForm(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Tambah Kategori
        </Button>
      ) : (
        <Card className="border-primary/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Tambah Kategori Baru</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={handleAdd} className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="cat-name">Nama Kategori *</Label>
                <Input
                  id="cat-name"
                  name="name"
                  required
                  minLength={2}
                  maxLength={100}
                  placeholder="Contoh: Media Pembelajaran Interaktif"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cat-desc">Deskripsi</Label>
                <Input
                  id="cat-desc"
                  name="description"
                  placeholder="Deskripsi singkat kategori (opsional)"
                  maxLength={255}
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" size="sm" disabled={adding}>
                  {adding ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  Simpan
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAddForm(false)}
                >
                  <X className="mr-2 h-4 w-4" />
                  Batal
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Categories List */}
      {categories.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-8 text-center">
            <Tags className="mb-2 h-8 w-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Belum ada kategori</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {categories.map((cat) => (
            <Card key={cat.id} className={!cat.is_active ? "opacity-50" : ""}>
              <CardContent className="p-4">
                {editingId === cat.id ? (
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label>Nama</Label>
                      <Input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        minLength={2}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Deskripsi</Label>
                      <Input
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleEdit(cat.id)}
                        disabled={saving || editName.trim().length < 2}
                      >
                        {saving ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <Save className="mr-2 h-4 w-4" />
                        )}
                        Simpan
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditingId(null)}
                      >
                        Batal
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{cat.name}</p>
                        <Badge variant={cat.is_active ? "secondary" : "outline"}>
                          {cat.is_active ? "Aktif" : "Nonaktif"}
                        </Badge>
                      </div>
                      {cat.description && (
                        <p className="mt-1 text-sm text-muted-foreground">
                          {cat.description}
                        </p>
                      )}
                    </div>
                    {cat.is_active && (
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => startEdit(cat)}
                          title="Edit kategori"
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(cat.id)}
                          disabled={deletingId === cat.id}
                          title="Nonaktifkan kategori"
                          className="text-destructive hover:text-destructive"
                        >
                          {deletingId === cat.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
