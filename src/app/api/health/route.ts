/**
 * GET /api/health — used by Vercel + uptime monitors + load balancers.
 */
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const hasNim = Boolean(process.env.NVIDIA_NIM_API_KEY);
  const hasSupabase = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const hasSupabaseService = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);

  return NextResponse.json({
    status: "ok",
    service: "ladestack-notes",
    version: "0.1.0-phase1a",
    phase: "1A — UI scaffold",
    timestamp: new Date().toISOString(),
    checks: {
      nim: hasNim,
      supabase_url: hasSupabase,
      supabase_service_key: hasSupabaseService,
      ready: hasNim && hasSupabase && hasSupabaseService,
    },
  });
}