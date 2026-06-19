"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { SourcePanel } from "@/components/sources/SourcePanel";
import { ChatPanel } from "@/components/chat/ChatPanel";
import { StudioPanel } from "@/components/studio/StudioPanel";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft, BookOpen, Settings, Share2, Sparkles, MoreHorizontal,
} from "lucide-react";
import type {
  Notebook, Source, ChatMessage as DbChatMessage, StudioOutput, StudioOutputType,
} from "@/lib/types/database.types";

export interface WorkspaceProps {
  notebook: Notebook;
  sources: Source[];
  messages: DbChatMessage[];
  outputs: StudioOutput[];
  isStreaming?: boolean;
  generatingType?: StudioOutputType | null;
  onAddSource: (input: { type: Source["type"]; url?: string; title?: string; text?: string; file?: File }) => Promise<void>;
  onDeleteSource?: (id: string) => void;
  onSendMessage: (message: string) => Promise<void>;
  onGenerate: (type: StudioOutputType, customisation: Record<string, unknown>) => Promise<void>;
  onDeleteOutput?: (id: string) => void;
  onUpdateTitle?: (title: string) => Promise<void>;
}

export function Workspace(props: WorkspaceProps) {
  const router = useRouter();
  const [editingTitle, setEditingTitle] = React.useState(false);
  const [title, setTitle] = React.useState(props.notebook.title);

  const handleSaveTitle = async () => {
    setEditingTitle(false);
    if (title.trim() && title !== props.notebook.title && props.onUpdateTitle) {
      await props.onUpdateTitle(title.trim());
    }
  };

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* Top bar */}
      <header className="border-b bg-background flex items-center justify-between px-4 h-14 shrink-0">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push("/")}
            title="Back to home"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="h-7 w-7 rounded-md bg-gradient-to-br from-navy-700 to-navy-900 flex items-center justify-center shrink-0">
            <BookOpen className="h-4 w-4 text-gold-400" />
          </div>
          {editingTitle ? (
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={handleSaveTitle}
              onKeyDown={(e) => { if (e.key === "Enter") handleSaveTitle(); if (e.key === "Escape") setEditingTitle(false); }}
              autoFocus
              className="font-semibold text-base bg-transparent border-b border-foreground/20 focus:border-foreground outline-none flex-1 max-w-md"
            />
          ) : (
            <button
              onClick={() => setEditingTitle(true)}
              className="font-semibold text-base truncate hover:text-gold-600 transition-colors text-left"
            >
              {props.notebook.title}
            </button>
          )}
          {props.notebook.is_public && (
            <Badge variant="outline" className="text-[10px]">Public</Badge>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-muted-foreground mr-2 hidden md:block">
            {new Date(props.notebook.updated_at).toLocaleDateString()}
          </span>
          <Button variant="ghost" size="icon" title="Customise notebook">
            <Sparkles className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" title="Share">
            <Share2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" title="Settings">
            <Settings className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" title="More">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </header>

      {/* Three-panel layout */}
      <div className="flex-1 grid grid-cols-[300px_1fr_360px] overflow-hidden">
        <aside className="border-r overflow-hidden">
          <SourcePanel
            notebookId={props.notebook.id}
            sources={props.sources}
            onAddSource={props.onAddSource}
            onDeleteSource={props.onDeleteSource}
          />
        </aside>
        <main className="overflow-hidden">
          <ChatPanel
            notebookId={props.notebook.id}
            messages={props.messages}
            sourceCount={props.sources.length}
            isStreaming={props.isStreaming}
            onSendMessage={props.onSendMessage}
          />
        </main>
        <aside className="border-l overflow-hidden">
          <StudioPanel
            notebookId={props.notebook.id}
            outputs={props.outputs}
            isGenerating={props.generatingType ?? null}
            onGenerate={props.onGenerate}
            onDeleteOutput={props.onDeleteOutput}
          />
        </aside>
      </div>
    </div>
  );
}