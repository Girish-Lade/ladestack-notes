/**
 * POST /api/studio/[type]
 * Phase 1D: generates Mind Map / Reports / Flashcards via LLM.
 * MVP scaffold: returns 501 with the contract for Phase 1D.
 */
import { NextRequest, NextResponse } from "next/server";
import type { StudioOutputType } from "@/lib/types/database.types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

interface StudioRequest {
  notebookId: string;
  customisation?: {
    language?: string;
    length?: "short" | "default" | "long";
    audience?: "beginner" | "general" | "expert";
    style?: string;
  };
}

const TYPE_TO_PROMPT: Record<StudioOutputType, string> = {
  mindmap: "Generate a hierarchical mind map from these sources. Output JSON: { root: { id, label, children: [...] } }",
  report: "Generate a structured report. Output JSON: { title, summary, sections: [{ heading, body }] }",
  flashcards: "Generate 8-12 flashcards. Output JSON: { cards: [{ front, back }] }",
  audio: "Audio Overview script — see Phase 2.",
  video: "Video Overview — see Phase 3.",
  quiz: "Multiple choice quiz — see Phase 2.",
  infographic: "Infographic structure — see Phase 3.",
  slidedeck: "Slide deck outline — see Phase 2.",
  datatable: "Data table extraction — see Phase 2.",
};

export async function POST(
  req: NextRequest,
  { params }: { params: { type: string } },
) {
  const type = params.type as StudioOutputType;
  const body = (await req.json()) as StudioRequest;

  if (!body.notebookId) {
    return NextResponse.json({ error: "Missing notebookId" }, { status: 400 });
  }
  if (!TYPE_TO_PROMPT[type]) {
    return NextResponse.json({ error: `Unknown studio type: ${type}` }, { status: 400 });
  }

  // Phase 1D contract — implementation outline:
  try {
    // 1. Fetch top-N chunks for the notebook from Supabase
    // 2. Build prompt with chunks + customisation
    // 3. Call LLM with JSON-mode prompt
    // 4. Validate + persist to studio_outputs table
    // 5. Return structured content

    return NextResponse.json({
      error: "Studio API not yet implemented. See Phase 1D in plan.",
      contract: { type, notebookId: body.notebookId, customisation: body.customisation },
      promptHint: TYPE_TO_PROMPT[type],
      requiredEnv: ["NVIDIA_NIM_API_KEY", "NEXT_PUBLIC_SUPABASE_URL"],
    }, { status: 501 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}