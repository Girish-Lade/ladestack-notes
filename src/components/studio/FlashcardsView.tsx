"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface Flashcard {
  front: string;
  back: string;
}

export interface FlashcardsData {
  cards: Flashcard[];
}

export function FlashcardsView({ data }: { data: unknown }) {
  const cards = parseFlashcardsData(data);
  if (!cards || cards.length === 0) return <p className="text-sm text-muted-foreground">No flashcards.</p>;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {cards.map((card, i) => (
        <FlashcardItem key={i} card={card} index={i + 1} />
      ))}
    </div>
  );
}

function FlashcardItem({ card, index }: { card: Flashcard; index: number }) {
  const [flipped, setFlipped] = React.useState(false);
  return (
    <button
      onClick={() => setFlipped(!flipped)}
      className={cn(
        "relative h-32 rounded-xl border p-3 text-left transition-all hover:shadow-md cursor-pointer [transform-style:preserve-3d]",
        flipped && "[transform:rotateY(180deg)]",
      )}
    >
      <div className="text-[10px] text-muted-foreground mb-1 flex items-center justify-between">
        <span>Card {index}</span>
        <span>{flipped ? "Answer" : "Click to flip"}</span>
      </div>
      <div className={cn("text-sm font-medium leading-snug", flipped && "text-emerald-600")}>
        {flipped ? card.back : card.front}
      </div>
    </button>
  );
}

function parseFlashcardsData(data: unknown): Flashcard[] | null {
  if (!data || typeof data !== "object") return null;
  if ("cards" in data && Array.isArray((data as FlashcardsData).cards)) {
    return (data as FlashcardsData).cards;
  }
  if (Array.isArray(data)) {
    return data as Flashcard[];
  }
  return null;
}