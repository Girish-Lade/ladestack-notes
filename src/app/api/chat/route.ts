/**
 * POST /api/chat
 * Phase 1C: streaming chat with RAG retrieval.
 * MVP scaffold: returns 501 with the exact contract that Phase 1C will implement.
 */
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

interface ChatRequest {
  notebookId: string;
  message: string;
  language?: string; // ISO code: en, hi, mr, bn, gu, kn, ml, pa, ta, te
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as ChatRequest;
  const { notebookId, message, language = "en" } = body;

  if (!notebookId || !message) {
    return NextResponse.json({ error: "Missing notebookId or message" }, { status: 400 });
  }

  // Phase 1C contract — this is what the implementation will look like:
  try {
    // 1. Embed the user query
    // const queryEmbedding = await embed(message);

    // 2. Retrieve top-k chunks via Supabase match_chunks RPC
    // const { data: chunks } = await supabase.rpc("match_chunks", {
    //   query_embedding: queryEmbedding,
    //   match_notebook_id: notebookId,
    //   match_threshold: 0.65,
    //   match_count: 12,
    // });

    // 3. Build context-augmented prompt
    // const systemPrompt = `You are a helpful assistant... respond in ${language}...`;
    // const context = chunks?.map((c) => `[Source ${c.source_id}]\n${c.content}`).join("\n\n");
    // const messages = [
    //   { role: "system", content: systemPrompt },
    //   { role: "user", content: `Context:\n${context}\n\nQuestion: ${message}` },
    // ];

    // 4. Stream the LLM response
    // const stream = await streamChatCompletion(messages);
    // return new Response(stream, { headers: { "Content-Type": "text/event-stream" } });

    // MVP: return placeholder
    return NextResponse.json({
      error: "Chat API not yet implemented. See Phase 1C in plan.",
      contract: { notebookId, message, language },
      requiredEnv: ["NVIDIA_NIM_API_KEY", "NEXT_PUBLIC_SUPABASE_URL"],
    }, { status: 501 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}