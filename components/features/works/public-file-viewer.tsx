"use client";

import { useState } from "react";
import { getSignedFileUrlAction } from "@/lib/actions/files";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  FileText, Image, ShieldCheck, Download, Eye, Loader2,
} from "lucide-react";
import { toast } from "sonner";

interface FileItem {
  id: string;
  file_type: string;
  file_path: string;
  file_name: string;
  mime_type: string;
  file_size: number;
}

interface PublicFileViewerProps {
  files: FileItem[];
}

const iconMap: Record<string, typeof FileText> = {
  pdf: FileText,
  poster: Image,
  hki: ShieldCheck,
};

const labelMap: Record<string, string> = {
  pdf: "Dokumen / Jurnal",
  poster: "Poster / Gambar",
  hki: "Dokumen HKI",
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function PublicFileViewer({ files }: PublicFileViewerProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewType, setPreviewType] = useState<string | null>(null);
  const [previewName, setPreviewName] = useState<string>("");
  const [loading, setLoading] = useState<string | null>(null);

  async function handlePreview(file: FileItem) {
    setLoading(file.id);
    const result = await getSignedFileUrlAction(file.file_path, file.file_type);
    setLoading(null);

    if (result.error || !result.url) {
      toast.error(result.error ?? "Gagal memuat preview");
      return;
    }

    setPreviewUrl(result.url);
    setPreviewType(file.mime_type);
    setPreviewName(file.file_name);
  }

  async function handleDownload(file: FileItem) {
    setLoading(file.id);
    const result = await getSignedFileUrlAction(file.file_path, file.file_type);
    setLoading(null);

    if (result.error || !result.url) {
      toast.error(result.error ?? "Gagal mengunduh file");
      return;
    }

    window.open(result.url, "_blank");
  }

  if (files.length === 0) return null;

  // Group files by type
  const grouped = files.reduce<Record<string, FileItem[]>>((acc, f) => {
    const key = f.file_type;
    if (!acc[key]) acc[key] = [];
    acc[key].push(f);
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      {Object.entries(grouped).map(([type, typeFiles]) => {
        const Icon = iconMap[type] ?? FileText;

        // For poster/image types, show image preview inline
        if (type === "poster") {
          return (
            <Card key={type}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Image className="h-5 w-5" />
                  {labelMap[type]}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {typeFiles.map((f) => (
                  <div key={f.id} className="space-y-2">
                    <button
                      type="button"
                      onClick={() => handlePreview(f)}
                      className="flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors hover:bg-accent"
                      disabled={loading === f.id}
                    >
                      {loading === f.id ? (
                        <Loader2 className="h-5 w-5 shrink-0 animate-spin" />
                      ) : (
                        <Eye className="h-5 w-5 shrink-0 text-primary" />
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{f.file_name}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatFileSize(f.file_size)} — Klik untuk preview
                        </p>
                      </div>
                    </button>
                  </div>
                ))}
              </CardContent>
            </Card>
          );
        }

        // For PDF and HKI, show preview + download buttons
        return (
          <Card key={type}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Icon className="h-5 w-5" />
                {labelMap[type] ?? type.toUpperCase()}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {typeFiles.map((f) => (
                <div
                  key={f.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className="h-5 w-5 shrink-0 text-muted-foreground" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{f.file_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatFileSize(f.file_size)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePreview(f)}
                      disabled={loading === f.id}
                    >
                      {loading === f.id ? (
                        <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                      ) : (
                        <Eye className="mr-1 h-4 w-4" />
                      )}
                      Preview
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDownload(f)}
                      disabled={loading === f.id}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        );
      })}

      {/* Preview Modal */}
      {previewUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="relative mx-4 flex max-h-[90vh] w-full max-w-4xl flex-col rounded-xl bg-background shadow-2xl">
            <div className="flex items-center justify-between border-b px-4 py-3">
              <p className="truncate text-sm font-medium">{previewName}</p>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" asChild>
                  <a href={previewUrl} target="_blank" rel="noopener noreferrer">
                    <Download className="mr-1 h-3 w-3" />
                    Download
                  </a>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setPreviewUrl(null);
                    setPreviewType(null);
                    setPreviewName("");
                  }}
                >
                  ✕
                </Button>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-4">
              {previewType === "application/pdf" ? (
                <iframe
                  src={previewUrl}
                  className="h-[70vh] w-full rounded-lg border"
                  title={`Preview: ${previewName}`}
                />
              ) : previewType?.startsWith("image/") ? (
                <div className="flex items-center justify-center">
                  <img
                    src={previewUrl}
                    alt={previewName}
                    className="max-h-[70vh] max-w-full rounded-lg object-contain"
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center gap-4 py-8">
                  <FileText className="h-12 w-12 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Preview tidak tersedia untuk format ini
                  </p>
                  <Button asChild>
                    <a href={previewUrl} target="_blank" rel="noopener noreferrer">
                      <Download className="mr-2 h-4 w-4" />
                      Download File
                    </a>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
