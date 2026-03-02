"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Copy, Check, Globe } from "lucide-react";
import { toast } from "sonner";

interface ShareLinkCardProps {
  slug: string;
}

export function ShareLinkCard({ slug }: ShareLinkCardProps) {
  const [copied, setCopied] = useState(false);

  const fullUrl = typeof window !== "undefined"
    ? `${window.location.origin}/p/works/${slug}`
    : `/p/works/${slug}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      toast.success("Link berhasil disalin ke clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Gagal menyalin link");
    }
  }

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardContent className="flex items-center justify-between p-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1">
            <Globe className="h-4 w-4 text-primary" />
            <p className="text-sm font-medium">Link Publik</p>
          </div>
          <p className="truncate text-sm text-muted-foreground">{fullUrl}</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleCopy}
          className="shrink-0 ml-3"
        >
          {copied ? (
            <>
              <Check className="mr-2 h-4 w-4 text-green-600" />
              Tersalin!
            </>
          ) : (
            <>
              <Copy className="mr-2 h-4 w-4" />
              Salin Link
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
