"use client";

import { useState, useRef } from "react";
import { uploadWorkFileAction, deleteWorkFileAction } from "@/lib/actions/works";
import type { WorkFile } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, Loader2, Trash2, FileText, Image, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

interface FileUploadSectionProps {
  workId: string;
  files: WorkFile[];
  fileType: "pdf" | "poster" | "hki";
  title: string;
  description: string;
  accept: string;
  maxSizeMb: number;
}

const iconMap = {
  pdf: FileText,
  poster: Image,
  hki: ShieldCheck,
  other: FileText,
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FileUploadSection({
  workId, files, fileType, title, description, accept, maxSizeMb,
}: FileUploadSectionProps) {
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const Icon = iconMap[fileType];

  const filteredFiles = files.filter((f) => f.file_type === fileType);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Client-side validation
    const maxBytes = maxSizeMb * 1024 * 1024;
    if (file.size > maxBytes) {
      toast.error(`Ukuran file terlalu besar. Maksimal ${maxSizeMb}MB, file Anda ${(file.size / (1024 * 1024)).toFixed(1)}MB`);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    const acceptedTypes = accept.split(",").map((t) => t.trim());
    if (!acceptedTypes.includes(file.type)) {
      toast.error(`Format file tidak didukung. Gunakan: ${acceptedTypes.join(", ")}`);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("work_id", workId);
    fd.append("file_type", fileType);
    const result = await uploadWorkFileAction(fd);
    setUploading(false);
    if (inputRef.current) inputRef.current.value = "";
    if (result.error) toast.error(result.error);
    else toast.success("File berhasil diunggah");
  }

  async function handleDelete(fileId: string) {
    setDeleting(fileId);
    const result = await deleteWorkFileAction(fileId, workId);
    setDeleting(null);
    if (result.error) toast.error(result.error);
    else toast.success("File berhasil dihapus");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Icon className="h-4 w-4" />
          {title}
        </CardTitle>
        <p className="text-sm text-muted-foreground">{description}</p>
      </CardHeader>
      <CardContent className="space-y-3">
        {filteredFiles.map((f) => (
          <div
            key={f.id}
            className="flex items-center justify-between rounded-lg border p-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{f.file_name}</p>
                <p className="text-xs text-muted-foreground">{formatFileSize(f.file_size)}</p>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={deleting === f.id}
              onClick={() => handleDelete(f.id)}
              aria-label={`Hapus ${f.file_name}`}
            >
              {deleting === f.id ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4 text-destructive" />
              )}
            </Button>
          </div>
        ))}

        <div>
          <label className="cursor-pointer">
            <div className="flex items-center justify-center gap-2 rounded-lg border-2 border-dashed p-4 transition-colors hover:border-primary hover:bg-accent/50">
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm">Mengunggah...</span>
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  <span className="text-sm">Upload {title} (maks {maxSizeMb}MB)</span>
                </>
              )}
            </div>
            <input
              ref={inputRef}
              type="file"
              accept={accept}
              className="hidden"
              onChange={handleUpload}
              disabled={uploading}
              aria-label={`Upload ${title}`}
            />
          </label>
        </div>
      </CardContent>
    </Card>
  );
}
