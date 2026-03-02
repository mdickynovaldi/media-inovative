"use client";

import { useState } from "react";
import { addWorkLinkAction, deleteWorkLinkAction } from "@/lib/actions/works";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Trash2, ExternalLink, Link as LinkIcon, Plus } from "lucide-react";
import { toast } from "sonner";
import { LINK_LABELS } from "@/lib/constants";

interface LinkSectionProps {
  workId: string;
  links: { id: string; url: string; label: string }[];
}

export function LinkSection({ workId, links }: LinkSectionProps) {
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [url, setUrl] = useState("");
  const [label, setLabel] = useState<string>(LINK_LABELS[0] || "Website");

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!url) return;

    setAdding(true);
    const result = await addWorkLinkAction(workId, url, label);
    setAdding(false);
    
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Link berhasil ditambahkan");
      setShowForm(false);
      setUrl("");
    }
  }

  async function handleDelete(linkId: string) {
    setDeleting(linkId);
    const result = await deleteWorkLinkAction(linkId, workId);
    setDeleting(null);
    if (result.error) toast.error(result.error);
    else toast.success("Link berhasil dihapus");
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="space-y-1">
          <CardTitle className="flex items-center gap-2 text-base">
            <LinkIcon className="h-4 w-4" />
            Link Website & Repository
          </CardTitle>
          <p className="text-sm text-muted-foreground pt-1">URL terkait resource atau demo karya ini.</p>
        </div>
        {!showForm && (
          <Button variant="outline" size="sm" onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Tambah Link
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-3 pt-4">
        {links.length === 0 && !showForm && (
          <div className="text-center rounded-lg border-2 border-dashed p-4 text-sm text-muted-foreground">
            Belum ada link yang ditambahkan.
          </div>
        )}
        
        <div className="space-y-3">
          {links.map((link) => (
            <div
              key={link.id}
              className="flex items-center justify-between rounded-lg border p-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{link.label}</p>
                  <a href={link.url} target="_blank" rel="noopener noreferrer" className="truncate text-xs text-muted-foreground hover:underline hover:text-primary">
                    {link.url}
                  </a>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={deleting === link.id}
                onClick={() => handleDelete(link.id)}
                aria-label={`Hapus link ${link.label}`}
              >
                {deleting === link.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4 text-destructive" />
                )}
              </Button>
            </div>
          ))}
        </div>

        {showForm && (
          <form onSubmit={handleAdd} className="space-y-3 rounded-lg border p-4 bg-muted/30">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="label" className="text-sm font-medium leading-none">Label</label>
                <select
                  id="label"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                  required
                >
                  {LINK_LABELS.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label htmlFor="url" className="text-sm font-medium leading-none">URL</label>
                <Input
                  id="url"
                  placeholder="https://..."
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setShowForm(false)} disabled={adding}>
                Batal
              </Button>
              <Button type="submit" size="sm" disabled={adding || !url}>
                {adding ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  "Simpan"
                )}
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
