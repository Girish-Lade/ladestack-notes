"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import { Workspace } from "@/components/notebook/Workspace";
import { nanoid } from "nanoid";
import type { Notebook, Source, ChatMessage, StudioOutput, StudioOutputType } from "@/lib/types/database.types";

// --- Local-first: notebook state stored in localStorage as fallback --------
// Production version will hit Supabase via /api/* routes.
// For MVP scaffolding, we keep state in component + IndexedDB.

export default function NotebookPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;

  const [notebook, setNotebook] = React.useState<Notebook | null>(null);
  const [sources, setSources] = React.useState<Source[]>([]);
  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const [outputs, setOutputs] = React.useState<StudioOutput[]>([]);
  const [isStreaming, setIsStreaming] = React.useState(false);
  const [generatingType, setGeneratingType] = React.useState<StudioOutputType | null>(null);
  const [loading, setLoading] = React.useState(true);

  // Initialise or load notebook
  React.useEffect(() => {
    if (!id) return;
    if (id === "new") {
      // Create a fresh notebook and redirect
      const freshId = nanoid(12);
      const newNotebook: Notebook = {
        id: freshId,
        owner_id: null,
        title: "Untitled notebook",
        description: null,
        cover_image_url: null,
        system_prompt: null,
        is_public: false,
        is_featured: false,
        source_count: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      saveNotebook(newNotebook);
      router.replace(`/notebook/${freshId}`);
      return;
    }
    loadNotebook(id);
  }, [id, router]);

  // ---- Persistence helpers (localStorage stub; replace with Supabase API) --
  const storageKey = (notebookId: string) => `ladestack-notes:notebook:${notebookId}`;

  const saveNotebook = (nb: Notebook) => {
    localStorage.setItem(storageKey(nb.id), JSON.stringify({
      notebook: nb,
      sources,
      messages,
      outputs,
    }));
  };

  const loadNotebook = (notebookId: string) => {
    setLoading(true);
    try {
      const raw = localStorage.getItem(storageKey(notebookId));
      if (raw) {
        const data = JSON.parse(raw);
        setNotebook(data.notebook);
        setSources(data.sources ?? []);
        setMessages(data.messages ?? []);
        setOutputs(data.outputs ?? []);
      } else {
        // Demo notebook for showcase
        const demoNotebook: Notebook = {
          id: notebookId,
          owner_id: null,
          title: notebookId.startsWith("demo-") ? demoTitles[notebookId] ?? "Demo notebook" : "Untitled notebook",
          description: null,
          cover_image_url: null,
          system_prompt: null,
          is_public: true,
          is_featured: notebookId.startsWith("demo-"),
          source_count: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        setNotebook(demoNotebook);
      }
    } finally {
      setLoading(false);
    }
  };

  // Persist whenever state changes (after initial load)
  React.useEffect(() => {
    if (notebook && !loading) {
      const data = { notebook, sources, messages, outputs };
      localStorage.setItem(storageKey(notebook.id), JSON.stringify(data));
    }
  }, [notebook, sources, messages, outputs, loading]);

  // ---- Handlers ------------------------------------------------------------
  const handleAddSource = async (input: { type: Source["type"]; url?: string; title?: string; text?: string; file?: File }) => {
    // TODO: wire to /api/sources for parsing + embedding
    // For MVP scaffold: optimistically add to list with "processing" status
    const newSource: Source = {
      id: nanoid(),
      notebook_id: notebook!.id,
      type: input.type,
      url: input.url ?? null,
      title: input.title ?? "Untitled source",
      raw_content: input.text ?? null,
      file_path: null,
      file_size_bytes: input.file?.size ?? null,
      mime_type: input.file?.type ?? null,
      language: null,
      status: "processing",
      error_message: null,
      metadata: {},
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setSources((s) => [...s, newSource]);

    // Simulate processing completing (replace with real /api call)
    setTimeout(() => {
      setSources((s) =>
        s.map((src) => (src.id === newSource.id ? { ...src, status: "ready", language: "en" } : src)),
      );
    }, 2000);
  };

  const handleDeleteSource = (id: string) => {
    setSources((s) => s.filter((src) => src.id !== id));
  };

  const handleSendMessage = async (content: string) => {
    if (!notebook) return;
    const userMsg: ChatMessage = {
      id: nanoid(),
      notebook_id: notebook.id,
      role: "user",
      content,
      cited_source_ids: [],
      cited_chunk_ids: [],
      model: null,
      language: null,
      metadata: {},
      created_at: new Date().toISOString(),
    };
    setMessages((m) => [...m, userMsg]);
    setIsStreaming(true);

    // TODO: replace with streaming fetch to /api/chat
    // For MVP scaffold: simulated response
    await new Promise((r) => setTimeout(r, 1200));
    const aiMsg: ChatMessage = {
      id: nanoid(),
      notebook_id: notebook.id,
      role: "assistant",
      content: `I&apos;d love to help with that! However, the chat API is not yet connected in this preview build. Once you wire up NVIDIA NIM and Supabase, I&apos;ll be able to ground my answers in your uploaded sources and respond in 9 Indian languages including Marathi and Hindi.\n\nIn the meantime, try uploading a source from the left panel to see how the UI behaves.`,
      cited_source_ids: sources.slice(0, 1).map((s) => s.id),
      cited_chunk_ids: [],
      model: "preview",
      language: null,
      metadata: {},
      created_at: new Date().toISOString(),
    };
    setMessages((m) => [...m, aiMsg]);
    setIsStreaming(false);
  };

  const handleGenerate = async (type: StudioOutputType, customisation: Record<string, unknown>) => {
    if (!notebook) return;
    setGeneratingType(type);

    // TODO: replace with real /api/studio/[type] call
    // For MVP scaffold: simulate generation with placeholder output
    await new Promise((r) => setTimeout(r, 2500));

    const placeholderContent: StudioOutput["content"] = (() => {
      switch (type) {
        case "mindmap":
          return {
            root: {
              id: "root",
              label: sources[0]?.title ?? "Notebook theme",
              children: [
                { id: "1", label: "Key concept A", children: [
                  { id: "1a", label: "Detail A1" },
                  { id: "1b", label: "Detail A2" },
                ]},
                { id: "2", label: "Key concept B", children: [
                  { id: "2a", label: "Detail B1" },
                ]},
                { id: "3", label: "Key concept C" },
              ],
            },
          };
        case "report":
          return {
            title: "Summary report",
            summary: "A concise overview of the key themes from your sources.",
            sections: [
              { heading: "Overview", body: "Preview scaffold: real report generation requires the API endpoints to be wired in. Once NVIDIA NIM is connected, this will be a customisable, source-grounded report." },
              { heading: "Key findings", body: "1. Multiple themes emerge across sources\n2. Cross-references strengthen arguments\n3. Gaps exist where additional sources are needed" },
              { heading: "Recommendations", body: "Add 2-3 more sources on the topic to strengthen the analysis." },
            ],
          };
        case "flashcards":
          return {
            cards: [
              { front: "What is the main thesis?", back: "Preview answer — wired up after API integration." },
              { front: "Who is the primary audience?", back: "General readers; technical detail is reserved for footnotes." },
              { front: "What evidence supports the claim?", back: "Three empirical studies cited in chapters 2, 4, and 7." },
              { front: "What are the counter-arguments?", back: "Two main counter-positions are acknowledged and refuted in the appendix." },
            ],
          };
        default:
          return { note: "Output type not yet implemented in preview." };
      }
    })();

    const newOutput: StudioOutput = {
      id: nanoid(),
      notebook_id: notebook.id,
      type,
      title: `${type.charAt(0).toUpperCase() + type.slice(1)} · ${new Date().toLocaleDateString()}`,
      customisation: customisation as unknown as StudioOutput["customisation"],
      content: placeholderContent,
      file_url: null,
      mime_type: null,
      status: "ready",
      error_message: null,
      metadata: {},
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setOutputs((o) => [newOutput, ...o]);
    setGeneratingType(null);
  };

  const handleUpdateTitle = async (newTitle: string) => {
    if (!notebook) return;
    setNotebook({ ...notebook, title: newTitle, updated_at: new Date().toISOString() });
  };

  if (loading || !notebook) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="h-8 w-8 border-2 border-foreground border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">Loading notebook...</p>
        </div>
      </div>
    );
  }

  return (
    <Workspace
      notebook={notebook}
      sources={sources}
      messages={messages}
      outputs={outputs}
      isStreaming={isStreaming}
      generatingType={generatingType}
      onAddSource={handleAddSource}
      onDeleteSource={handleDeleteSource}
      onSendMessage={handleSendMessage}
      onGenerate={handleGenerate}
      onUpdateTitle={handleUpdateTitle}
    />
  );
}

const demoTitles: Record<string, string> = {
  "demo-sherlock": "Complete Sherlock Holmes",
  "demo-austen": "Jane Austen: The Complete Works",
  "demo-archive": "Archive 1945",
  "demo-atlantic": "How To Build A Life",
};