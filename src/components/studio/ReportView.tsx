"use client";

import * as React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export interface ReportData {
  title?: string;
  summary?: string;
  sections?: Array<{ heading: string; body: string }>;
  markdown?: string; // alternative: full markdown string
}

export function ReportView({ data }: { data: unknown }) {
  const report = parseReportData(data);
  if (!report) return <p className="text-sm text-muted-foreground">No report data.</p>;

  // If we got a full markdown blob, render that directly
  if (report.markdown) {
    return (
      <article className="prose prose-sm max-w-none dark:prose-invert">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{report.markdown}</ReactMarkdown>
      </article>
    );
  }

  return (
    <article className="space-y-4">
      {report.title && (
        <h2 className="text-xl font-bold tracking-tight">{report.title}</h2>
      )}
      {report.summary && (
        <p className="text-sm text-muted-foreground leading-relaxed italic border-l-2 border-gold-400 pl-3">
          {report.summary}
        </p>
      )}
      {report.sections?.map((section, i) => (
        <section key={i} className="space-y-2">
          <h3 className="text-base font-semibold">{section.heading}</h3>
          <div className="text-sm leading-relaxed whitespace-pre-wrap text-foreground/90">
            {section.body}
          </div>
        </section>
      ))}
    </article>
  );
}

function parseReportData(data: unknown): ReportData | null {
  if (!data || typeof data !== "object") return null;
  return data as ReportData;
}