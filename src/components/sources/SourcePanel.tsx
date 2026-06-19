"use client";

import * as React from "react";
import { cn, formatRelativeDate, formatBytes } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { AddSourceModal } from "@/components/sources/AddSourceModal";
import {
  Plus, FileText, Globe, Video, Type, Loader2, AlertCircle,
  CheckCircle2, Trash2, Search,
} from "lucide-react";
import type { Source } from "@/lib/types/database.types";

const TYPE_ICONS = {
  pdf: FileText,
  website: Globe,
  youtube: Video,
  text: Type,
  audio: FileText,
  drive: FileText,
} as const;

const TYPE_COLORS = {
  pdf: "text-red-500",
  website: "text-blue-500",
  youtube: "text-red-600",
  text: "text-purple-500",
  audio: "text-emerald-500",
  drive: "text-yellow-500",
} as const;

export interface SourcePanelProps {
  notebookId: string;
  sources: Source[];
  onAddSource: (input: { type: Source["type"]; url?: string; title?: string; text?: string; file?: File }) => Promise<void>;
  onDeleteSource?: (id: string) => void;
}

export function SourcePanel({ sources, onAddSource, onDeleteSource }: SourcePanelProps) {
  const [modalOpen, setModalOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");

  const filtered = sources.filter(
    (s) => !search || s.title.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="border-b p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-sm">Sources</h2>
          <span className="text-xs text-muted-foreground">{sources.length}</span>
        </div>
        <Button
          onClick={() => setModalOpen(true)}
          className="w-full justify-center bg-card border border-dashed border-muted-foreground/30 hover:border-gold-500/50 hover:bg-gold-50/30 text-foreground shadow-none"
          variant="outline"
        >
          <Plus className="h-4 w-4" />
          Add sources
        </Button>
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search sources..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 h-8 text-xs rounded-md border bg-muted/30 focus:bg-background focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>
      </div>

      {/* Source list */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
        {filtered.length === 0 ? (
          <EmptyState onAddClick={() => setModalOpen(true)} />
        ) : (
          filtered.map((source) => (
            <SourceItem key={source.id} source={source} onDelete={onDeleteSource} />
          ))
        )}
      </div>

      <AddSourceModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onAddSource={onAddSource}
      />
    </div>
  );
}

function SourceItem({ source, onDelete }: { source: Source; onDelete?: (id: string) => void }) {
  const Icon = TYPE_ICONS[source.type] ?? FileText;
  const color = TYPE_COLORS[source.type] ?? "text-muted-foreground";
  return (
    <div className="group flex items-start gap-2.5 p-2.5 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors">
      <div className={cn("mt-0.5 shrink-0", color)}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="text-sm font-medium truncate flex-1">{source.title}</p>
          <SourceStatusBadge status={source.status} />
        </div>
        <p className="text-xs text-muted-foreground mt-0.5 truncate">
          {source.file_size_bytes && formatBytes(source.file_size_bytes)}
          {source.language && ` · ${source.language.toUpperCase()}`}
          {source.file_size_bytes && ` · ${formatRelativeDate(source.created_at)}`}
        </p>
      </div>
      {onDelete && (
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive"
          onClick={() => onDelete(source.id)}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      )}
    </div>
  );
}

function SourceStatusBadge({ status }: { status: Source["status"] }) {
  if (status === "ready") {
    return <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />;
  }
  if (status === "failed") {
    return <AlertCircle className="h-3.5 w-3.5 text-red-500 shrink-0" />;
  }
  return <Loader2 className="h-3.5 w-3.5 text-muted-foreground animate-spin shrink-0" />;
}

function EmptyState({ onAddClick }: { onAddClick: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-4">
      <div className="h-14 w-14 rounded-full bg-muted flex items-center justify-center mb-3">
        <FileText className="h-7 w-7 text-muted-foreground/60" />
      </div>
      <p className="text-sm font-medium mb-1">Saved sources will appear here</p>
      <p className="text-xs text-muted-foreground mb-4 leading-relaxed">
        Click <span className="font-medium">Add sources</span> above to add PDFs, websites, text, videos, or audio files.
      </p>
      <Button onClick={onAddClick} variant="outline" size="sm">
        <Plus className="h-3.5 w-3.5" /> Add your first source
      </Button>
    </div>
  );
}