/**
 * Database types — generated to match supabase/migrations/0001_init.sql.
 * Regenerate via: supabase gen types typescript --local > src/lib/types/database.types.ts
 * For now, we hand-write the core types so the build passes.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type SourceType = "pdf" | "website" | "youtube" | "text" | "audio" | "drive";
export type SourceStatus = "processing" | "ready" | "failed";
export type StudioOutputType =
  | "audio" | "video" | "mindmap" | "report"
  | "flashcards" | "quiz" | "infographic" | "slidedeck" | "datatable";

export type Notebook = {
  id: string;
  owner_id: string | null;
  title: string;
  description: string | null;
  cover_image_url: string | null;
  system_prompt: string | null;
  is_public: boolean;
  is_featured: boolean;
  source_count: number;
  created_at: string;
  updated_at: string;
};

export type Source = {
  id: string;
  notebook_id: string;
  type: SourceType;
  url: string | null;
  title: string;
  raw_content: string | null;
  file_path: string | null;
  file_size_bytes: number | null;
  mime_type: string | null;
  language: string | null;
  status: SourceStatus;
  error_message: string | null;
  metadata: Json;
  created_at: string;
  updated_at: string;
};

export type Chunk = {
  id: string;
  source_id: string;
  notebook_id: string;
  content: string;
  chunk_index: number;
  token_count: number | null;
  language: string | null;
  embedding: number[] | null;
  metadata: Json;
  created_at: string;
};

export type ChatMessage = {
  id: string;
  notebook_id: string;
  role: "user" | "assistant" | "system";
  content: string;
  cited_source_ids: string[];
  cited_chunk_ids: string[];
  model: string | null;
  language: string | null;
  metadata: Json;
  created_at: string;
};

export type StudioOutput = {
  id: string;
  notebook_id: string;
  type: StudioOutputType;
  title: string | null;
  customisation: Json;
  content: Json;
  file_url: string | null;
  mime_type: string | null;
  status: "processing" | "ready" | "failed";
  error_message: string | null;
  metadata: Json;
  created_at: string;
  updated_at: string;
};

export type Note = {
  id: string;
  notebook_id: string;
  content: Json;
  created_at: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      notebooks: { Row: Notebook; Insert: Partial<Notebook>; Update: Partial<Notebook> };
      sources: { Row: Source; Insert: Partial<Source>; Update: Partial<Source> };
      chunks: { Row: Chunk; Insert: Partial<Chunk>; Update: Partial<Chunk> };
      chat_messages: { Row: ChatMessage; Insert: Partial<ChatMessage>; Update: Partial<ChatMessage> };
      studio_outputs: { Row: StudioOutput; Insert: Partial<StudioOutput>; Update: Partial<StudioOutput> };
      notes: { Row: Note; Insert: Partial<Note>; Update: Partial<Note> };
    };
    Views: { [_ in never]: never };
    Functions: {
      match_chunks: {
        Args: {
          query_embedding: number[];
          match_notebook_id: string;
          match_threshold?: number;
          match_count?: number;
        };
        Returns: Array<{ id: string; source_id: string; content: string; chunk_index: number; similarity: number }>;
      };
    };
    Enums: { [_ in never]: never };
  };
};

// --- Constants used across the app -----------------------------------------
export const SUPPORTED_LANGUAGES = [
  { code: "en", name: "English", native: "English", ttsVoice: "en-US-JennyNeural" },
  { code: "hi", name: "Hindi", native: "हिन्दी", ttsVoice: "hi-IN-SwaraNeural" },
  { code: "bn", name: "Bengali", native: "বাংলা", ttsVoice: "bn-IN-TanishaaNeural" },
  { code: "gu", name: "Gujarati", native: "ગુજરાતી", ttsVoice: "gu-IN-DhwaniNeural" },
  { code: "kn", name: "Kannada", native: "ಕನ್ನಡ", ttsVoice: "kn-IN-SapnaNeural" },
  { code: "ml", name: "Malayalam", native: "മലയാളം", ttsVoice: "ml-IN-SobhanaNeural" },
  { code: "mr", name: "Marathi", native: "मराठी", ttsVoice: "mr-IN-AarohiNeural" },
  { code: "pa", name: "Punjabi", native: "ਪੰਜਾਬੀ", ttsVoice: "pa-IN-GurpreetNeural" },
  { code: "ta", name: "Tamil", native: "தமிழ்", ttsVoice: "ta-IN-PallaviNeural" },
  { code: "te", name: "Telugu", native: "తెలుగు", ttsVoice: "te-IN-ShrutiNeural" },
] as const;

export type LanguageCode = (typeof SUPPORTED_LANGUAGES)[number]["code"];