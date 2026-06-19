"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface MindMapNode {
  id: string;
  label: string;
  children?: MindMapNode[];
}

export function MindMapView({ data }: { data: unknown }) {
  const root = parseMindMapData(data);
  if (!root) return <p className="text-sm text-muted-foreground">No mind map data.</p>;

  return (
    <div className="overflow-auto">
      <ul className="space-y-1 list-none">
        <MindMapNodeView node={root} depth={0} />
      </ul>
    </div>
  );
}

function MindMapNodeView({ node, depth }: { node: MindMapNode; depth: number }) {
  const [expanded, setExpanded] = React.useState(true);
  const hasChildren = node.children && node.children.length > 0;
  return (
    <li>
      <button
        onClick={() => hasChildren && setExpanded(!expanded)}
        className={cn(
          "flex items-center gap-1.5 text-left text-sm py-1 px-2 rounded hover:bg-accent transition-colors w-full",
          depth === 0 && "font-semibold text-base",
          depth === 1 && "font-medium text-foreground",
          depth >= 2 && "text-muted-foreground",
        )}
      >
        {hasChildren && (
          <span className={cn("text-xs transition-transform", !expanded && "-rotate-90")}>▼</span>
        )}
        <span className="truncate">{node.label}</span>
      </button>
      {hasChildren && expanded && (
        <ul className="ml-4 border-l border-muted pl-3 space-y-0.5 list-none mt-0.5">
          {node.children!.map((child) => (
            <MindMapNodeView key={child.id} node={child} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}

function parseMindMapData(data: unknown): MindMapNode | null {
  if (!data) return null;
  // Expect shape: { root: { id, label, children: [...] } } or just the root
  if (typeof data === "object" && data && "root" in data) {
    return (data as { root: MindMapNode }).root;
  }
  if (typeof data === "object" && data && "label" in data) {
    return data as MindMapNode;
  }
  return null;
}