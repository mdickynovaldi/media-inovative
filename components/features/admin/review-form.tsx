"use client";

import { useState } from "react";
import { reviewWorkAction } from "@/lib/actions/admin";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, RotateCw, Globe, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { WorkStatus } from "@/lib/types/database";

interface ReviewFormProps {
  workId: string;
  currentStatus: WorkStatus;
}

const actions = [
  { status: "approved", label: "Setujui", icon: CheckCircle, variant: "default" as const, color: "text-green-600" },
  { status: "published", label: "Publikasi", icon: Globe, variant: "default" as const, color: "text-blue-600" },
  { status: "revision", label: "Minta Revisi", icon: RotateCw, variant: "outline" as const, color: "text-orange-600" },
  { status: "rejected", label: "Tolak", icon: XCircle, variant: "destructive" as const, color: "text-red-600" },
];

export function ReviewForm({ workId, currentStatus }: ReviewFormProps) {
  const [selectedAction, setSelectedAction] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const canReview = ["submitted", "revision", "approved"].includes(currentStatus);
  if (!canReview) return null;

  async function handleSubmit(formData: FormData) {
    if (!selectedAction) return;
    setSubmitting(true);
    formData.set("work_id", workId);
    formData.set("new_status", selectedAction);

    const result = await reviewWorkAction(formData);
    setSubmitting(false);

    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Review berhasil disimpan");
      setSelectedAction(null);
    }
  }

  return (
    <Card className="border-primary/20">
      <CardHeader>
        <CardTitle>Review Karya</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2 mb-4">
          {actions.map((action) => (
            <Button
              key={action.status}
              type="button"
              variant={selectedAction === action.status ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedAction(action.status)}
              className={selectedAction === action.status ? "" : action.color}
            >
              <action.icon className="mr-1 h-4 w-4" />
              {action.label}
            </Button>
          ))}
        </div>

        {selectedAction && (
          <form action={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="feedback">
                Feedback{" "}
                {(selectedAction === "rejected" || selectedAction === "revision") && (
                  <span className="text-destructive">*</span>
                )}
              </Label>
              <textarea
                id="feedback"
                name="feedback"
                rows={4}
                required={selectedAction === "rejected" || selectedAction === "revision"}
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder={
                  selectedAction === "rejected"
                    ? "Jelaskan alasan penolakan (wajib)..."
                    : selectedAction === "revision"
                    ? "Jelaskan revisi yang diperlukan (wajib)..."
                    : "Komentar opsional..."
                }
                maxLength={2000}
              />
            </div>
            <Button type="submit" disabled={submitting}>
              {submitting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Konfirmasi Review
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
