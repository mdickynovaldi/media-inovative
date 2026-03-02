"use client";

import { useState } from "react";
import { submitWorkAction, deleteWorkAction } from "@/lib/actions/works";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Send, Trash2, Loader2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import type { WorkStatus } from "@/lib/types/database";

interface WorkStatusActionsProps {
  workId: string;
  status: WorkStatus;
}

export function WorkStatusActions({ workId, status }: WorkStatusActionsProps) {
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const canSubmit = status === "draft" || status === "revision";
  const canDelete = status === "draft";

  async function handleSubmit() {
    setSubmitting(true);
    const result = await submitWorkAction(workId);
    setSubmitting(false);
    if (result.error) toast.error(result.error);
    else toast.success("Karya berhasil disubmit untuk review");
  }

  async function handleDelete() {
    setDeleting(true);
    const result = await deleteWorkAction(workId);
    // deleteWorkAction redirects on success
    if (result?.error) {
      setDeleting(false);
      toast.error(result.error);
    }
  }

  if (!canSubmit && !canDelete) return null;

  return (
    <Card>
      <CardContent className="flex items-center gap-3 p-4">
        {canSubmit && (
          <Button onClick={handleSubmit} disabled={submitting}>
            {submitting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Send className="mr-2 h-4 w-4" />
            )}
            Submit untuk Review
          </Button>
        )}

        {canDelete && !showDeleteConfirm && (
          <Button
            variant="outline"
            className="text-destructive"
            onClick={() => setShowDeleteConfirm(true)}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Hapus
          </Button>
        )}

        {showDeleteConfirm && (
          <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
            <AlertTriangle className="h-4 w-4 text-destructive" />
            <span className="text-sm">Yakin ingin menghapus karya ini?</span>
            <Button size="sm" variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Ya, Hapus"}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setShowDeleteConfirm(false)}>
              Batal
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
