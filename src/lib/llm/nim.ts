/**
 * NVIDIA NIM client — typed wrapper for chat completions and embeddings.
 *
 * Models used in MVP:
 *   - LLM:    meta/llama-3.3-70b-instruct        (chat, streaming)
 *   - LLM-fast: meta/llama-3.1-8b-instruct      (small tasks: titles, summaries)
 *   - Embed:  baai/bge-m3                        (multilingual, 1024-dim, supports Indian languages)
 *   - Alt:    nvidia/llama-3.2-nv-embedqa-1b-v2  (if bge-m3 unavailable)
 *
 * NIM is OpenAI-API-compatible, so we use the openai SDK style.
 */

const NIM_BASE_URL = process.env.NVIDIA_NIM_BASE_URL || "https://integrate.api.nvidia.com/v1";
const NIM_API_KEY = process.env.NVIDIA_NIM_API_KEY!;

export const MODELS = {
  chat: "meta/llama-3.3-70b-instruct",
  chatFast: "meta/llama-3.1-8b-instruct",
  embed: "baai/bge-m3",
  embedAlt: "nvidia/llama-3.2-nv-embedqa-1b-v2",
} as const;

export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

// --- Chat completion (non-streaming) ----------------------------------------
export async function chatCompletion(
  messages: ChatMessage[],
  options: {
    model?: string;
    temperature?: number;
    maxTokens?: number;
    topP?: number;
  } = {},
) {
  const res = await fetch(`${NIM_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${NIM_API_KEY}`,
    },
    body: JSON.stringify({
      model: options.model || MODELS.chat,
      messages,
      temperature: options.temperature ?? 0.7,
      max_tokens: options.maxTokens ?? 2048,
      top_p: options.topP ?? 0.9,
      stream: false,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`NVIDIA NIM chat failed: ${res.status} ${err.slice(0, 200)}`);
  }

  const data = await res.json();
  return {
    content: data.choices?.[0]?.message?.content ?? "",
    model: data.model,
    usage: data.usage,
  };
}

// --- Chat completion (streaming — returns ReadableStream of text chunks) ----
export async function streamChatCompletion(
  messages: ChatMessage[],
  options: {
    model?: string;
    temperature?: number;
    maxTokens?: number;
  } = {},
): Promise<ReadableStream<Uint8Array>> {
  const res = await fetch(`${NIM_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${NIM_API_KEY}`,
      Accept: "text/event-stream",
    },
    body: JSON.stringify({
      model: options.model || MODELS.chat,
      messages,
      temperature: options.temperature ?? 0.7,
      max_tokens: options.maxTokens ?? 2048,
      stream: true,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`NVIDIA NIM stream failed: ${res.status} ${err.slice(0, 200)}`);
  }

  if (!res.body) throw new Error("No body in NIM streaming response");
  return res.body;
}

// --- Embeddings (single text) -----------------------------------------------
export async function embed(text: string, model: string = MODELS.embed): Promise<number[]> {
  const res = await fetch(`${NIM_BASE_URL}/embeddings`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${NIM_API_KEY}`,
    },
    body: JSON.stringify({ input: text, model }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`NVIDIA NIM embed failed: ${res.status} ${err.slice(0, 200)}`);
  }

  const data = await res.json();
  return data.data?.[0]?.embedding ?? [];
}

// --- Embeddings (batch) -----------------------------------------------------
export async function embedBatch(texts: string[], model: string = MODELS.embed): Promise<number[][]> {
  // NIM accepts up to ~50 inputs per call; batch in chunks of 32 for safety
  const BATCH_SIZE = 32;
  const allEmbeddings: number[][] = [];

  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE);
    const res = await fetch(`${NIM_BASE_URL}/embeddings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${NIM_API_KEY}`,
      },
      body: JSON.stringify({ input: batch, model }),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`NVIDIA NIM embed batch failed: ${res.status} ${err.slice(0, 200)}`);
    }

    const data = await res.json();
    for (const item of data.data ?? []) {
      allEmbeddings.push(item.embedding);
    }
  }

  return allEmbeddings;
}