"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ArrowUp, Sparkles, Loader2, User, Bot } from "lucide-react";
import type { ChatMessage } from "@/lib/types/database.types";
import { SUPPORTED_LANGUAGES } from "@/lib/types/database.types";

export interface ChatPanelProps {
  notebookId: string;
  messages: ChatMessage[];
  sourceCount: number;
  isStreaming?: boolean;
  onSendMessage: (message: string) => Promise<void>;
  onCustomise?: () => void;
}

export function ChatPanel({ messages, sourceCount, isStreaming, onSendMessage, onCustomise }: ChatPanelProps) {
  const [input, setInput] = React.useState("");
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || isStreaming) return;
    setInput("");
    await onSendMessage(trimmed);
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="border-b px-5 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="font-semibold text-sm">Chat</h2>
          {sourceCount > 0 && (
            <Badge variant="outline" className="text-xs">
              {sourceCount} source{sourceCount !== 1 ? "s" : ""}
            </Badge>
          )}
        </div>
        {onCustomise && (
          <Button variant="ghost" size="sm" onClick={onCustomise}>
            <Sparkles className="h-3.5 w-3.5" /> Customise
          </Button>
        )}
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <EmptyChat hasSources={sourceCount > 0} />
        ) : (
          <div className="max-w-3xl mx-auto px-5 py-6 space-y-6">
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            {isStreaming && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" /> Generating...
              </div>
            )}
          </div>
        )}
      </div>

      {/* Input */}
      <div className="border-t p-4 bg-background">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder={
                sourceCount > 0
                  ? "Ask anything about your sources..."
                  : "Add a source to get started..."
              }
              disabled={sourceCount === 0 || isStreaming}
              rows={1}
              className="resize-none pr-12 min-h-[44px] max-h-32"
            />
            <Button
              size="icon"
              variant="gold"
              onClick={handleSend}
              disabled={!input.trim() || sourceCount === 0 || isStreaming}
              className="absolute right-2 bottom-2 h-8 w-8"
            >
              <ArrowUp className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-[10px] text-muted-foreground mt-2 text-center">
            Responses are grounded in your sources. LadeStack Notes can be inaccurate; please double-check responses.
          </p>
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";
  return (
    <div className={cn("flex gap-3 animate-fade-in", isUser ? "justify-end" : "justify-start")}>
      {!isUser && (
        <div className="shrink-0 h-8 w-8 rounded-full bg-gradient-to-br from-navy-700 to-navy-900 flex items-center justify-center">
          <Bot className="h-4 w-4 text-gold-400" />
        </div>
      )}
      <div className={cn("rounded-2xl px-4 py-2.5 max-w-[85%]", isUser ? "bg-navy-700 text-white" : "bg-muted")}>
        <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.content}</p>
        {message.cited_source_ids.length > 0 && (
          <div className="flex gap-1 mt-2 flex-wrap">
            {message.cited_source_ids.slice(0, 5).map((id, i) => (
              <Badge key={`${id}-${i}`} variant="secondary" className="text-[10px] cursor-pointer hover:bg-accent">
                Source {i + 1}
              </Badge>
            ))}
          </div>
        )}
      </div>
      {isUser && (
        <div className="shrink-0 h-8 w-8 rounded-full bg-gold-500 flex items-center justify-center">
          <User className="h-4 w-4 text-navy-950" />
        </div>
      )}
    </div>
  );
}

function EmptyChat({ hasSources }: { hasSources: boolean }) {
  return (
    <div className="h-full flex flex-col items-center justify-center px-8 text-center">
      <div className="h-16 w-16 rounded-full bg-gradient-to-br from-navy-700 to-navy-900 flex items-center justify-center mb-4">
        <Sparkles className="h-7 w-7 text-gold-400" />
      </div>
      <h3 className="text-lg font-semibold mb-2">Ask your sources anything</h3>
      <p className="text-sm text-muted-foreground max-w-md mb-6">
        {hasSources
          ? "Your sources are ready. Try a question like 'Summarise the key points' or 'Compare X with Y'."
          : "Add your first source to begin. PDF, website, YouTube, or plain text."}
      </p>
      {hasSources && (
        <div className="grid grid-cols-1 gap-2 max-w-md w-full">
          {[
            "Give me a 5-bullet summary",
            "What are the key takeaways?",
            "Compare the main viewpoints",
            "Generate study questions",
          ].map((q) => (
            <button
              key={q}
              className="text-left text-sm px-3 py-2 rounded-lg border bg-card hover:bg-accent transition-colors"
            >
              {q}
            </button>
          ))}
        </div>
      )}
      <div className="mt-8 flex flex-wrap gap-1 justify-center max-w-md">
        <p className="text-xs text-muted-foreground w-full mb-2">Works in 9 languages:</p>
        {SUPPORTED_LANGUAGES.slice(0, 9).map((l) => (
          <Badge key={l.code} variant="outline" className="text-[10px]">{l.native}</Badge>
        ))}
      </div>
    </div>
  );
}