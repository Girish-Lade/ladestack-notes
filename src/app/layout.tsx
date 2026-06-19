import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://notes.ladestack.in"),
  title: {
    default: "LadeStack Notes — Your AI notebook, in your language",
    template: "%s · LadeStack Notes",
  },
  description:
    "Free, no-login, AI-powered notebook. Upload PDFs, websites, YouTube, or text. Chat grounded in your sources. Generates Mind Maps, Reports, Flashcards, and more. Built for India — supports 9 Indian languages.",
  keywords: [
    "NotebookLM alternative",
    "AI notebook",
    "RAG chat",
    "Indian languages",
    "Hindi AI",
    "Marathi AI",
    "Bengali AI",
    "free AI tools",
    "LadeStack",
    "PDF chat",
    "YouTube summary",
  ],
  authors: [{ name: "LadeStack", url: "https://ladestack.in" }],
  creator: "Girish Lade",
  publisher: "LadeStack",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://notes.ladestack.in",
    title: "LadeStack Notes — Your AI notebook, in your language",
    description:
      "NotebookLM-grade notebook, free. 9 Indian languages. Mind Maps, Reports, Flashcards. No login.",
    siteName: "LadeStack Notes",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "LadeStack Notes",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "LadeStack Notes",
    description: "Your AI notebook, in your language. Free.",
    creator: "@ladestack",
  },
  robots: { index: true, follow: true },
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased">{children}</body>
    </html>
  );
}