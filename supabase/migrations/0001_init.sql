-- =============================================================================
-- LadeStack Notes — Database schema
-- NotebookLM clone for India: source-grounded RAG + 9 Indian languages
-- =============================================================================
-- Run on Supabase: supabase db push (after supabase link)
-- Or paste into Supabase SQL Editor
-- =============================================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- =============================================================================
-- notebooks
-- =============================================================================
CREATE TABLE IF NOT EXISTS notebooks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID,                          -- null in MVP (anonymous local-first)
  title TEXT NOT NULL DEFAULT 'Untitled notebook',
  description TEXT,
  cover_image_url TEXT,
  system_prompt TEXT,                     -- custom instructions for the LLM
  is_public BOOLEAN NOT NULL DEFAULT false,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  source_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_notebooks_owner ON notebooks(owner_id);
CREATE INDEX idx_notebooks_public ON notebooks(is_public) WHERE is_public = true;
CREATE INDEX idx_notebooks_featured ON notebooks(is_featured) WHERE is_featured = true;
CREATE INDEX idx_notebooks_updated ON notebooks(updated_at DESC);

-- =============================================================================
-- sources
-- =============================================================================
CREATE TABLE IF NOT EXISTS sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notebook_id UUID NOT NULL REFERENCES notebooks(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('pdf', 'website', 'youtube', 'text', 'audio', 'drive')),
  url TEXT,
  title TEXT NOT NULL,
  raw_content TEXT,                       -- extracted markdown
  file_path TEXT,                         -- Supabase Storage path for original file
  file_size_bytes BIGINT,
  mime_type TEXT,
  language TEXT,                          -- detected language: 'en', 'hi', 'mr', etc.
  status TEXT NOT NULL DEFAULT 'processing' CHECK (status IN ('processing', 'ready', 'failed')),
  error_message TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_sources_notebook ON sources(notebook_id);
CREATE INDEX idx_sources_status ON sources(status);

-- =============================================================================
-- chunks (with vector embeddings)
-- =============================================================================
CREATE TABLE IF NOT EXISTS chunks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id UUID NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
  notebook_id UUID NOT NULL REFERENCES notebooks(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  chunk_index INTEGER NOT NULL,
  token_count INTEGER,
  language TEXT,
  embedding vector(1024),                 -- NVIDIA bge-m3 / nv-embedqa dim
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- HNSW index for fast cosine similarity search (better than IVFFlat for <1M vectors)
CREATE INDEX IF NOT EXISTS idx_chunks_embedding ON chunks
  USING hnsw (embedding vector_cosine_ops);
CREATE INDEX idx_chunks_notebook ON chunks(notebook_id);
CREATE INDEX idx_chunks_source ON chunks(source_id);

-- =============================================================================
-- chat_messages
-- =============================================================================
CREATE TABLE IF NOT EXISTS chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notebook_id UUID NOT NULL REFERENCES notebooks(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  cited_source_ids UUID[] DEFAULT '{}::uuid[],
  cited_chunk_ids UUID[] DEFAULT '{}::uuid[],
  model TEXT,                             -- 'meta/llama-3.3-70b-instruct', etc.
  language TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_chat_messages_notebook ON chat_messages(notebook_id, created_at);

-- =============================================================================
-- studio_outputs
-- =============================================================================
CREATE TABLE IF NOT EXISTS studio_outputs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notebook_id UUID NOT NULL REFERENCES notebooks(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('audio', 'video', 'mindmap', 'report', 'flashcards',
                                      'quiz', 'infographic', 'slidedeck', 'datatable')),
  title TEXT,
  customisation JSONB NOT NULL DEFAULT '{}'::jsonb,  -- language, length, style, audience
  content JSONB NOT NULL DEFAULT '{}'::jsonb,        -- structured output
  file_url TEXT,                                       -- for audio/video/file outputs
  mime_type TEXT,
  status TEXT NOT NULL DEFAULT 'processing' CHECK (status IN ('processing', 'ready', 'failed')),
  error_message TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_studio_outputs_notebook ON studio_outputs(notebook_id, type, created_at DESC);

-- =============================================================================
-- notes (Tiptap rich-text notes per notebook)
-- =============================================================================
CREATE TABLE IF NOT EXISTS notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notebook_id UUID NOT NULL REFERENCES notebooks(id) ON DELETE CASCADE,
  content JSONB NOT NULL DEFAULT '{}'::jsonb,  -- Tiptap doc
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(notebook_id)
);

-- =============================================================================
-- Trigger: keep notebook.source_count in sync
-- =============================================================================
CREATE OR REPLACE FUNCTION update_notebook_source_count() RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE notebooks SET source_count = source_count + 1, updated_at = now()
      WHERE id = NEW.notebook_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE notebooks SET source_count = GREATEST(0, source_count - 1), updated_at = now()
      WHERE id = OLD.notebook_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_update_source_count ON sources;
CREATE TRIGGER trg_update_source_count
  AFTER INSERT OR DELETE ON sources
  FOR EACH ROW EXECUTE FUNCTION update_notebook_source_count();

-- =============================================================================
-- RLS: Row-Level Security (defer to Phase 2 when auth lands; MVP is anonymous)
-- =============================================================================
-- ALTER TABLE notebooks ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE sources ENABLE ROW LEVEL SECURITY;
-- ... etc.

-- =============================================================================
-- Helper: semantic search function
-- =============================================================================
CREATE OR REPLACE FUNCTION match_chunks(
  query_embedding vector(1024),
  match_notebook_id UUID,
  match_threshold FLOAT DEFAULT 0.65,
  match_count INT DEFAULT 12
) RETURNS TABLE (
  id UUID,
  source_id UUID,
  content TEXT,
  chunk_index INT,
  similarity FLOAT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    c.id,
    c.source_id,
    c.content,
    c.chunk_index,
    1 - (c.embedding <=> query_embedding) AS similarity
  FROM chunks c
  WHERE c.notebook_id = match_notebook_id
    AND 1 - (c.embedding <=> query_embedding) > match_threshold
  ORDER BY c.embedding <=> query_embedding
  LIMIT match_count;
END;
$$ LANGUAGE plpgsql;