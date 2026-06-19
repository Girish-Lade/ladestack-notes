/**
 * POST /api/sources
 * Phase 1B: accepts source input (PDF file, URL, text), triggers parse+embed pipeline.
 * MVP scaffold: returns accepted status with mock source id.
 */
import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import type { SourceType } from "@/lib/types/database.types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Disable body parser size limit for PDFs (max 50MB)
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const contentType = req.headers.get("content-type") ?? "";

  try {
    let sourceInput: {
      type: SourceType;
      notebookId: string;
      url?: string;
      title?: string;
      text?: string;
    };

    if (contentType.includes("multipart/form-data")) {
      // PDF upload
      const form = await req.formData();
      const file = form.get("file") as File | null;
      const notebookId = form.get("notebookId") as string;
      if (!file || !notebookId) {
        return NextResponse.json({ error: "Missing file or notebookId" }, { status: 400 });
      }
      sourceInput = {
        type: "pdf",
        notebookId,
        title: file.name,
        // TODO Phase 1B: upload file to Supabase Storage, then enqueue parse job
      };
    } else {
      // JSON: website, youtube, text
      const body = await req.json();
      sourceInput = body;
      if (!sourceInput.type || !sourceInput.notebookId) {
        return NextResponse.json({ error: "Missing type or notebookId" }, { status: 400 });
      }
    }

    // TODO Phase 1B: persist to Supabase + enqueue BullMQ job
    // For now, return mock accepted response
    const sourceId = nanoid();
    return NextResponse.json({
      id: sourceId,
      status: "processing",
      message: "Source accepted. Worker will parse and embed.",
      ...sourceInput,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  // List sources for a notebook
  const notebookId = req.nextUrl.searchParams.get("notebookId");
  if (!notebookId) {
    return NextResponse.json({ error: "Missing notebookId" }, { status: 400 });
  }
  // TODO Phase 1B: query Supabase
  return NextResponse.json({ sources: [], notebookId });
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }
  // TODO Phase 1B: delete from Supabase + cleanup Storage
  return NextResponse.json({ deleted: true, id });
}