# LadeStack Notes

> Your AI notebook. In your language. Free.
> NotebookLM-grade RAG chat + Mind Maps + Reports + Flashcards, built for India.

![Status](https://img.shields.io/badge/status-MVP%20scaffold-yellow)
![Stack](https://img.shields.io/badge/Next.js-14-black)
![License](https://img.shields.io/badge/license-MIT-green)

**LadeStack Notes** is a free, no-login alternative to Google NotebookLM. Upload PDFs, websites, YouTube videos, or text. Chat with your sources in 9 Indian languages. Generate Mind Maps, Reports, and Flashcards in one click.

🔗 **Live:** [notes.ladestack.in](https://notes.ladestack.in) _(coming soon)_

---

## Why this exists

Google NotebookLM is incredible — but:

1. **No Indian-language source grounding.** Hindi, Marathi, Bengali PDFs can't be queried in the same language.
2. **Forces Google login.** Anonymous use is impossible.
3. **Limited source types and counts.**
4. **Vendor lock-in** to Google's LLM and audio models.

LadeStack Notes fixes all four. Built on NVIDIA NIM, Supabase pgvector, and the open-source stack. MIT licensed.

---

## Features (MVP scope)

| Feature | Status |
|---|---|
| Three-panel workspace (Sources · Chat · Studio) | ✅ Shipped |
| Add sources: PDF, Website, YouTube, Text | ✅ UI ready, parsers wired in Phase 1B |
| Streaming chat with source citations | ✅ UI ready, /api/chat in Phase 1C |
| Multi-language RAG (9 Indian languages) | ✅ Embeddings via bge-m3, prompts in Phase 1C |
| Mind Map generator | ✅ UI ready, prompt in Phase 1D |
| Reports generator | ✅ UI ready, prompt in Phase 1D |
| Flashcards generator | ✅ UI ready, prompt in Phase 1D |
| Notebook management (create/rename/delete) | ✅ Local-first via IndexedDB |
| Cover images + custom notes | ✅ Phase 1.5 |
| Audio Overview (two-speaker podcast) | 🔜 Phase 2 (Edge TTS / ElevenLabs) |
| Video Overview | 🔜 Phase 3 |
| Quiz, Infographic, Slide Deck, Data Table | 🔜 Phase 2 |
| Sharing / multiplayer | 🔜 Phase 3 |

---

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 14 (App Router) + TypeScript |
| Styling | Tailwind CSS + shadcn/ui patterns |
| Animations | Framer Motion |
| Vector DB | Supabase pgvector (1024-dim, HNSW index) |
| Relational DB | Supabase Postgres |
| LLM | NVIDIA NIM (`llama-3.3-70b-instruct`, `bge-m3` embeddings) |
| State | Zustand + TanStack Query |
| Markdown | react-markdown + remark-gfm |
| Mind map | reactflow + mermaid (lazy) |
| Editor (notes) | Tiptap (Phase 1.5) |
| Background jobs | BullMQ + Redis (Phase 1B) |
| Deployment | Vercel + DigitalOcean droplet (Crawl4AI worker) |

---

## Project structure

```
ladestack-notes/
├── src/
│   ├── app/
│   │   ├── layout.tsx              # Root layout, fonts, metadata, SEO
│   │   ├── page.tsx                # Landing page (featured + recent notebooks)
│   │   ├── globals.css             # Tailwind base + theme tokens
│   │   └── notebook/[id]/page.tsx  # Three-panel workspace
│   ├── components/
│   │   ├── ui/                     # shadcn-style primitives (button, card, dialog, etc.)
│   │   ├── sources/                # SourcePanel, AddSourceModal
│   │   ├── chat/                   # ChatPanel (streaming, citations)
│   │   ├── studio/                 # StudioPanel + MindMapView, ReportView, FlashcardsView
│   │   └── notebook/               # Workspace (three-panel layout)
│   ├── lib/
│   │   ├── supabase/client.ts      # Supabase client (browser + server + admin)
│   │   ├── llm/nim.ts              # NVIDIA NIM client (chat, stream, embed)
│   │   ├── types/database.types.ts # Postgres schema types + SUPPORTED_LANGUAGES
│   │   └── utils.ts                # cn(), formatters
│   └── (workers/ coming Phase 1B)
├── supabase/
│   └── migrations/0001_init.sql    # Full schema with pgvector
├── .env.example                    # Copy to .env.local
├── tailwind.config.ts              # Navy + Gold LadeStack palette
└── package.json
```

---

## Local development

### Prerequisites

- Node.js 20+
- npm 10+
- Supabase project (free tier works)
- NVIDIA NIM API key (sign up at [build.nvidia.com](https://build.nvidia.com))

### Setup

```bash
# 1. Clone
git clone https://github.com/Girish-Lade/ladestack-notes
cd ladestack-notes

# 2. Install
npm install

# 3. Env
cp .env.example .env.local
# Fill in SUPABASE_URL, SUPABASE_ANON_KEY, NVIDIA_NIM_API_KEY

# 4. Database schema
# Run supabase/migrations/0001_init.sql in Supabase SQL editor
# OR: supabase link --project-ref YOUR_REF && supabase db push

# 5. Dev server
npm run dev
# Open http://localhost:3000
```

### Build

```bash
npm run build
npm start
```

---

## Phased build roadmap

See `.hermes/plans/2026-06-19_notebooklm-clone.md` (or the archived copy in `Hermes contents/LadeStack-Notes-Plan-2026/`) for the full plan.

| Phase | Scope | Target |
|---|---|---|
| **1A — Infra** | ✅ Done in this scaffold: Next.js 14, Supabase, NIM, schema, landing page, workspace UI | Done |
| **1B — Source ingestion** | Wire PDF/Website/YouTube/Text parsers, BullMQ worker, embedding pipeline | Week 2 |
| **1C — RAG chat** | Streaming /api/chat with top-k retrieval, inline citations, multi-language | Week 3 |
| **1D — Studio outputs** | Mind Map, Report, Flashcards LLM prompts and outputs | Week 4 |
| **1E — Polish** | Cover images, Tiptap notes, theme, mobile, SEO, analytics, launch | Weeks 5-6 |
| **2 — Growth** | Audio Overview (Edge TTS / ElevenLabs), Quiz, Data Table, Slide Deck, Fast Research, Drive/Notion connectors | Months 2-3 |
| **3 — Parity** | Video Overview, Infographic (FLUX), multiplayer (Yjs), PWA | Months 4-6 |

---

## Competitive context

Open-source NotebookLM-style projects surveyed during planning:

- **SurfSense** (15k stars, Apache-2.0) — biggest competitor. Same UX axis. LadeStack Notes differentiates on India + ecosystem.
- **Podcastfy** (6.4k stars) — Audio Overview generation pattern we copy in Phase 2.
- **NotebookLlaMa** (1.9k stars, LlamaCloud) — reference only.
- **PageLM** (1.6k stars) — education niche.

The wedge: **Indian-language RAG (Marathi, Hindi, etc.) + LadeStack ecosystem integration.** Nobody else is doing it well.

---

## Contributing

This is currently a solo founder build. Phase 2 will open issues for community contribution. Until then, file bugs via GitHub Issues.

---

## License

MIT © [Girish Lade](https://github.com/Girish-Lade) · [LadeStack](https://ladestack.in)
---

Built by [Girish Lade](https://github.com/girishlade111) · [LadeStack](https://ladestack.in)
