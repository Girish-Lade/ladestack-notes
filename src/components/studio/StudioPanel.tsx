"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Brain, FileText, BookOpen, MessageSquare, Sparkles, Presentation,
  PanelRight, Loader2, ChevronRight,
} from "lucide-react";
import type { StudioOutput, StudioOutputType } from "@/lib/types/database.types";
import { MindMapView } from "./MindMapView";
import { ReportView } from "./ReportView";
import { FlashcardsView } from "./FlashcardsView";
import { SUPPORTED_LANGUAGES } from "@/lib/types/database.types";

const STUDIO_TILES: Array<{
  type: StudioOutputType;
  label: string;
  icon: React.ElementType;
  available: boolean;
  tileClass: string;
  textClass: string;
  desc: string;
}> = [
  { type: "mindmap",    label: "Mind Map",      icon: Brain,        available: true,  tileClass: "studio-tile-mindmap",    textClass: "text-purple-600", desc: "Visual structure of your sources" },
  { type: "report",     label: "Reports",        icon: FileText,     available: true,  tileClass: "studio-tile-reports",    textClass: "text-orange-600", desc: "Customisable summary report" },
  { type: "flashcards", label: "Flashcards",    icon: BookOpen,     available: true,  tileClass: "studio-tile-flashcards", textClass: "text-pink-600",   desc: "Q&A pairs for quick revision" },
  { type: "audio",      label: "Audio Overview", icon: Sparkles,     available: false, tileClass: "studio-tile-audio",      textClass: "text-emerald-600", desc: "Two-speaker podcast (Phase 2)" },
  { type: "quiz",       label: "Quiz",           icon: MessageSquare, available: false, tileClass: "studio-tile-quiz",       textClass: "text-blue-600",   desc: "Multiple choice (Phase 2)" },
  { type: "slidedeck",  label: "Slide Deck",     icon: Presentation,   available: false, tileClass: "studio-tile-slides",     textClass: "text-yellow-600", desc: "Visual presentation (Phase 2)" },
];

export interface StudioPanelProps {
  notebookId: string;
  outputs: StudioOutput[];
  isGenerating?: StudioOutputType | null;
  onGenerate: (type: StudioOutputType, customisation: Record<string, unknown>) => Promise<void>;
  onDeleteOutput?: (id: string) => void;
}

export function StudioPanel({ outputs, isGenerating, onGenerate }: StudioPanelProps) {
  const [activeOutput, setActiveOutput] = React.useState<StudioOutput | null>(null);
  const [customisingType, setCustomisingType] = React.useState<StudioOutputType | null>(null);

  // Group outputs by type, newest first
  const byType = React.useMemo(() => {
    const map = new Map<StudioOutputType, StudioOutput[]>();
    for (const o of outputs) {
      const list = map.get(o.type) ?? [];
      list.push(o);
      map.set(o.type, list);
    }
    for (const list of map.values()) (list as StudioOutput[]).sort((a: StudioOutput, b: StudioOutput) => b.created_at.localeCompare(a.created_at));
    return map;
  }, [outputs]);

  const renderOutputContent = (output: StudioOutput) => {
    switch (output.type) {
      case "mindmap":    return <MindMapView data={output.content} />;
      case "report":     return <ReportView data={output.content} />;
      case "flashcards": return <FlashcardsView data={output.content} />;
      default:           return <pre className="text-xs">{JSON.stringify(output.content, null, 2)}</pre>;
    }
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="border-b p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-sm flex items-center gap-2">
            <PanelRight className="h-4 w-4" /> Studio
          </h2>
        </div>
        {/* Languages strip */}
        <div className="rounded-lg bg-gradient-to-r from-emerald-50 to-emerald-100/40 dark:from-emerald-950/40 dark:to-emerald-900/20 p-2.5">
          <p className="text-[11px] text-emerald-700 dark:text-emerald-300 leading-relaxed">
            <Sparkles className="inline h-3 w-3 mr-1" />
            Create an Audio Overview in:{" "}
            {SUPPORTED_LANGUAGES.slice(1).map((l, i) => (
              <span key={l.code}>
                <span className="font-medium">{l.native}</span>
                {i < SUPPORTED_LANGUAGES.length - 2 ? ", " : ""}
              </span>
            ))}
            <span className="text-muted-foreground/70"> (coming soon)</span>
          </p>
        </div>
      </div>

      {/* Output grid */}
      <div className="flex-1 overflow-y-auto p-3">
        {activeOutput ? (
          <div className="space-y-3">
            <button
              onClick={() => setActiveOutput(null)}
              className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
            >
              ← Back to all outputs
            </button>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-sm">{activeOutput.title ?? activeOutput.type}</h3>
                  <Badge variant="outline" className="text-[10px]">
                    {new Date(activeOutput.created_at).toLocaleDateString()}
                  </Badge>
                </div>
                {renderOutputContent(activeOutput)}
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {STUDIO_TILES.map((tile) => {
              const list = byType.get(tile.type) ?? [];
              const Icon = tile.icon;
              const isLoading = isGenerating === tile.type;
              return (
                <div key={tile.type} className="space-y-2">
                  <button
                    onClick={() => tile.available && setCustomisingType(tile.type)}
                    disabled={!tile.available || isLoading}
                    className={cn(
                      "w-full text-left p-3 rounded-xl border transition-all group relative overflow-hidden",
                      tile.tileClass,
                      tile.available
                        ? "hover:border-foreground/20 cursor-pointer hover:scale-[1.02]"
                        : "opacity-60 cursor-not-allowed",
                    )}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <Icon className={cn("h-5 w-5", tile.textClass)} />
                      {!tile.available && (
                        <Badge variant="outline" className="text-[9px] py-0 px-1">SOON</Badge>
                      )}
                      {isLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    </div>
                    <p className="text-xs font-medium">{tile.label}</p>
                    <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">
                      {tile.desc}
                    </p>
                  </button>
                  {list.length > 0 && (
                    <button
                      onClick={() => setActiveOutput(list[0])}
                      className="w-full text-left text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1 px-1"
                    >
                      <span>View latest</span>
                      <ChevronRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Customisation modal */}
      {customisingType && (
        <CustomiseStudioModal
          type={customisingType}
          onClose={() => setCustomisingType(null)}
          onGenerate={async (customisation) => {
            await onGenerate(customisingType, customisation);
            setCustomisingType(null);
          }}
        />
      )}
    </div>
  );
}

function CustomiseStudioModal({
  type, onClose, onGenerate,
}: { type: StudioOutputType; onClose: () => void; onGenerate: (c: Record<string, unknown>) => Promise<void> }) {
  const [language, setLanguage] = React.useState("en");
  const [length, setLength] = React.useState<"short" | "default" | "long">("default");
  const [audience, setAudience] = React.useState<"general" | "beginner" | "expert">("general");
  const [style, setStyle] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const meta = STUDIO_TILES.find((t) => t.type === type);

  const handleGenerate = async () => {
    setBusy(true);
    try {
      await onGenerate({
        language,
        length,
        audience,
        style: style || undefined,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      <Card className="w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
        <CardContent className="p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {meta && <meta.icon className={cn("h-5 w-5", meta.textClass)} />}
              <h3 className="font-semibold">Generate {meta?.label}</h3>
            </div>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground">✕</button>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium mb-1.5 block">Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full h-9 rounded-md border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.name} ({l.native})
                  </option>
                ))}
              </select>
            </div>

            {type === "report" && (
              <>
                <div>
                  <label className="text-xs font-medium mb-1.5 block">Length</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(["short", "default", "long"] as const).map((l) => (
                      <button
                        key={l}
                        onClick={() => setLength(l)}
                        className={cn(
                          "h-9 rounded-md border text-xs font-medium capitalize transition-colors",
                          length === l ? "bg-foreground text-background border-foreground" : "hover:bg-accent",
                        )}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium mb-1.5 block">Audience</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(["beginner", "general", "expert"] as const).map((a) => (
                      <button
                        key={a}
                        onClick={() => setAudience(a)}
                        className={cn(
                          "h-9 rounded-md border text-xs font-medium capitalize transition-colors",
                          audience === a ? "bg-foreground text-background border-foreground" : "hover:bg-accent",
                        )}
                      >
                        {a}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium mb-1.5 block">Style hint (optional)</label>
                  <input
                    type="text"
                    value={style}
                    onChange={(e) => setStyle(e.target.value)}
                    placeholder="e.g. 'bold and playful' or 'academic'"
                    className="w-full h-9 rounded-md border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              </>
            )}
          </div>

          <button
            onClick={handleGenerate}
            disabled={busy}
            className="w-full h-10 rounded-lg bg-gradient-to-r from-gold-500 to-gold-400 text-navy-950 font-semibold text-sm flex items-center justify-center gap-2 hover:from-gold-400 hover:to-gold-300 disabled:opacity-50"
          >
            {busy ? <><Loader2 className="h-4 w-4 animate-spin" /> Generating...</> : <>Generate <ChevronRight className="h-4 w-4" /></>}
          </button>
        </CardContent>
      </Card>
    </div>
  );
}