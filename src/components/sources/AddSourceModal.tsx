"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, Globe, Video, Type, ArrowRight, Upload, Loader2 } from "lucide-react";

type SourceType = "pdf" | "website" | "youtube" | "text";

export interface AddSourceModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddSource: (input: {
    type: SourceType;
    url?: string;
    title?: string;
    text?: string;
    file?: File;
  }) => Promise<void>;
}

export function AddSourceModal({ open, onOpenChange, onAddSource }: AddSourceModalProps) {
  const [activeTab, setActiveTab] = React.useState<SourceType>("pdf");
  const [url, setUrl] = React.useState("");
  const [title, setTitle] = React.useState("");
  const [text, setText] = React.useState("");
  const [file, setFile] = React.useState<File | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const reset = () => {
    setUrl(""); setTitle(""); setText(""); setFile(null); setSubmitting(false);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      if (activeTab === "pdf") {
        if (!file) return;
        await onAddSource({ type: "pdf", file, title: file.name });
      } else if (activeTab === "website" || activeTab === "youtube") {
        if (!url) return;
        await onAddSource({ type: activeTab, url, title: title || url });
      } else if (activeTab === "text") {
        if (!text.trim()) return;
        await onAddSource({ type: "text", text, title: title || "Pasted text" });
      }
      reset();
      onOpenChange(false);
    } finally {
      setSubmitting(false);
    }
  };

  const canSubmit = () => {
    if (submitting) return false;
    if (activeTab === "pdf") return !!file;
    if (activeTab === "website" || activeTab === "youtube") return !!url.trim();
    if (activeTab === "text") return text.trim().length > 20;
    return false;
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) reset(); onOpenChange(o); }}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Add sources
          </DialogTitle>
          <DialogDescription>
            Upload PDFs, paste website or YouTube URLs, or drop in raw text. Sources are parsed and embedded for grounded chat.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as SourceType)} className="mt-2">
          <TabsList className="grid grid-cols-4 w-full">
            <TabsTrigger value="pdf"><Upload className="h-4 w-4" /> PDF</TabsTrigger>
            <TabsTrigger value="website"><Globe className="h-4 w-4" /> Website</TabsTrigger>
            <TabsTrigger value="youtube"><Video className="h-4 w-4" /> YouTube</TabsTrigger>
            <TabsTrigger value="text"><Type className="h-4 w-4" /> Text</TabsTrigger>
          </TabsList>

          {/* PDF */}
          <TabsContent value="pdf" className="space-y-4">
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); }}
              onDrop={(e) => {
                e.preventDefault();
                const droppedFile = e.dataTransfer.files[0];
                if (droppedFile && droppedFile.type === "application/pdf") setFile(droppedFile);
              }}
              className="border-2 border-dashed border-muted-foreground/25 rounded-xl p-10 text-center cursor-pointer hover:border-gold-500/50 hover:bg-gold-50/30 transition-colors"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
              {file ? (
                <div className="flex items-center justify-center gap-3">
                  <FileText className="h-8 w-8 text-red-500" />
                  <div className="text-left">
                    <p className="font-medium">{file.name}</p>
                    <p className="text-xs text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                </div>
              ) : (
                <>
                  <Upload className="h-10 w-10 mx-auto mb-3 text-muted-foreground/50" />
                  <p className="font-medium mb-1">Drop your PDF here</p>
                  <p className="text-sm text-muted-foreground">or click to browse · max 50MB</p>
                </>
              )}
            </div>
          </TabsContent>

          {/* Website */}
          <TabsContent value="website" className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Website URL</label>
              <Input
                type="url"
                placeholder="https://example.com/article"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                autoFocus
              />
              <p className="text-xs text-muted-foreground mt-1.5">
                We&apos;ll extract the visible text via Crawl4AI. Paid articles aren&apos;t supported.
              </p>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Title (optional)</label>
              <Input
                type="text"
                placeholder="Auto-detected from page"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
          </TabsContent>

          {/* YouTube */}
          <TabsContent value="youtube" className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">YouTube URL</label>
              <Input
                type="url"
                placeholder="https://youtube.com/watch?v=..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                autoFocus
              />
              <p className="text-xs text-muted-foreground mt-1.5">
                Only public videos are supported. We use the official transcript.
              </p>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Title (optional)</label>
              <Input
                type="text"
                placeholder="Auto-detected from video"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
          </TabsContent>

          {/* Text */}
          <TabsContent value="text" className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Title</label>
              <Input
                type="text"
                placeholder="e.g. Meeting notes from 19 Jun 2026"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Content</label>
              <Textarea
                placeholder="Paste or type your content here. Minimum 20 characters."
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={10}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground mt-1.5">
                {text.length.toLocaleString()} characters
              </p>
            </div>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-2 mt-4">
          <Button variant="ghost" onClick={() => { reset(); onOpenChange(false); }} disabled={submitting}>
            Cancel
          </Button>
          <Button variant="gold" onClick={handleSubmit} disabled={!canSubmit()}>
            {submitting ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Adding...</>
            ) : (
              <>Add source <ArrowRight className="h-4 w-4" /></>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}