import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  FileText, Globe, Video, Type, Sparkles, Brain, Map, MessageSquare,
  Languages, Lock, Heart, ArrowRight, Plus, BookOpen,
} from "lucide-react";

// --- Featured notebooks (mock data for MVP landing page) ---------------------
const FEATURED_NOTEBOOKS = [
  {
    id: "demo-sherlock",
    title: "Complete Sherlock Holmes",
    source: "Sir Arthur Conan Doyle",
    cover: "from-amber-900 to-amber-700",
    date: "May 2026",
    sources: 62,
    isPublic: true,
  },
  {
    id: "demo-austen",
    title: "Jane Austen: The Complete Works",
    source: "Arts & Culture",
    cover: "from-rose-900 to-rose-700",
    date: "Nov 2025",
    sources: 11,
    isPublic: true,
  },
  {
    id: "demo-archive",
    title: "Archive 1945",
    source: "The Economist",
    cover: "from-zinc-900 to-zinc-700",
    date: "Sept 2025",
    sources: 27,
    isPublic: true,
  },
  {
    id: "demo-atlantic",
    title: "How To Build A Life",
    source: "The Atlantic",
    cover: "from-yellow-700 to-yellow-500",
    date: "Apr 2025",
    sources: 46,
    isPublic: true,
  },
];

// --- Source type cards ------------------------------------------------------
const SOURCE_TYPES = [
  { icon: FileText, label: "PDF", color: "text-red-500", desc: "Upload documents" },
  { icon: Globe, label: "Website", color: "text-blue-500", desc: "Paste any URL" },
  { icon: Video, label: "YouTube", color: "text-red-600", desc: "Paste video link" },
  { icon: Type, label: "Text", color: "text-purple-500", desc: "Paste or type" },
];

// --- Studio output cards ----------------------------------------------------
const STUDIO_OUTPUTS = [
  { icon: Brain, label: "Mind Map", color: "from-purple-500/20 to-purple-500/5", text: "text-purple-600" },
  { icon: FileText, label: "Reports", color: "from-orange-500/20 to-orange-500/5", text: "text-orange-600" },
  { icon: BookOpen, label: "Flashcards", color: "from-pink-500/20 to-pink-500/5", text: "text-pink-600" },
  { icon: MessageSquare, label: "Quiz", color: "from-blue-500/20 to-blue-500/5", text: "text-blue-600", soon: true },
  { icon: Sparkles, label: "Audio Overview", color: "from-emerald-500/20 to-emerald-500/5", text: "text-emerald-600", soon: true },
  { icon: Map, label: "Slide Deck", color: "from-yellow-500/20 to-yellow-500/5", text: "text-yellow-600", soon: true },
];

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Top nav */}
      <header className="border-b bg-background/80 backdrop-blur-md sticky top-0 z-40">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-navy-700 to-navy-900 flex items-center justify-center">
              <BookOpen className="h-5 w-5 text-gold-400" />
            </div>
            <span className="font-bold text-lg">LadeStack Notes</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/docs" className="text-sm text-muted-foreground hover:text-foreground hidden md:block">
              Docs
            </Link>
            <Link href="/pricing" className="text-sm text-muted-foreground hover:text-foreground hidden md:block">
              Pricing
            </Link>
            <Button asChild variant="gold">
              <Link href="/notebook/new">
                <Plus className="h-4 w-4" /> Create notebook
              </Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="container mx-auto px-4 py-20 text-center">
        <Badge variant="gold" className="mb-6">
          <Heart className="h-3 w-3 mr-1" /> Made in India, for the world
        </Badge>
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
          Your AI notebook.
          <br />
          <span className="bg-gradient-to-r from-gold-500 via-gold-400 to-gold-600 bg-clip-text text-transparent">
            In your language.
          </span>
        </h1>
        <p className="text-sm text-muted-foreground max-w-2xl mx-auto mb-10">
          The free, no-login alternative to NotebookLM. Upload PDFs, websites, YouTube videos, or text.
          Chat grounded in your sources. Generate Mind Maps, Reports, and Flashcards in seconds.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Button asChild variant="gold" size="lg">
            <Link href="/notebook/new">
              <Plus className="h-5 w-5" /> Create your first notebook
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="#featured">See examples <ArrowRight className="h-4 w-4" /></Link>
          </Button>
        </div>
        <p className="text-sm text-muted-foreground mt-6 flex items-center justify-center gap-2">
          <Lock className="h-3 w-3" /> No login. No tracking. Your notes stay yours.
        </p>
      </section>

      {/* Languages bar */}
      <section className="border-y bg-gradient-to-r from-navy-50 via-gold-50 to-navy-50 dark:from-navy-950 dark:via-navy-900 dark:to-navy-950 py-6">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
            <span className="text-muted-foreground flex items-center gap-2">
              <Languages className="h-4 w-4" />
              Built for 9 Indian languages:
            </span>
            {["English", "हिन्दी", "বাংলা", "ગુજરાતી", "ಕನ್ನಡ", "മലയാളം", "मराठी", "ਪੰਜਾਬੀ", "தமிழ்", "తెలుగు"].map((lang) => (
              <Badge key={lang} variant="outline" className="font-normal">
                {lang}
              </Badge>
            ))}
          </div>
        </div>
      </section>

      {/* Sources */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-3">Add any source</h2>
          <p className="text-sm text-muted-foreground max-w-xl mx-auto">
            NotebookLM-grade RAG works across PDFs, websites, YouTube videos, and raw text.
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
          {SOURCE_TYPES.map(({ icon: Icon, label, color, desc }) => (
            <Card key={label} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6 text-center">
                <Icon className={`h-8 w-8 mx-auto mb-3 ${color}`} />
                <h3 className="font-semibold mb-1">{label}</h3>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Studio outputs */}
      <section className="bg-muted/30 py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <Badge variant="gold" className="mb-3">Studio</Badge>
            <h2 className="text-3xl font-bold mb-3">Generate, don&apos;t just chat</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              One click turns your sources into Mind Maps, Reports, Flashcards, and more.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 max-w-5xl mx-auto">
            {STUDIO_OUTPUTS.map(({ icon: Icon, label, color, text, soon }) => (
              <Card key={label} className={`relative bg-gradient-to-br ${color} hover:scale-105 transition-transform cursor-pointer`}>
                <CardContent className="p-5 text-center">
                  <Icon className={`h-7 w-7 mx-auto mb-2 ${text}`} />
                  <h3 className="font-medium text-sm">{label}</h3>
                  {soon && <Badge variant="outline" className="absolute top-2 right-2 text-[10px] py-0 px-1.5">SOON</Badge>}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Featured notebooks */}
      <section id="featured" className="container mx-auto px-4 py-20">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold">Featured notebooks</h2>
          <Link href="/explore" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
            See all <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURED_NOTEBOOKS.map((nb) => (
            <Link href={`/notebook/${nb.id}`} key={nb.id}>
              <Card className="overflow-hidden hover:shadow-lg transition-shadow group cursor-pointer h-full">
                <div className={`h-40 bg-gradient-to-br ${nb.cover} flex items-center justify-center relative`}>
                  <BookOpen className="h-12 w-12 text-white/30 group-hover:text-white/60 transition-colors" />
                  {nb.isPublic && (
                    <Badge variant="outline" className="absolute top-2 right-2 bg-white/90 text-foreground text-[10px]">
                      <Globe className="h-3 w-3 mr-1" /> Public
                    </Badge>
                  )}
                </div>
                <CardContent className="p-4">
                  <p className="text-xs text-muted-foreground mb-1">{nb.source}</p>
                  <h3 className="font-semibold text-sm leading-snug mb-3 line-clamp-2">{nb.title}</h3>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{nb.date}</span>
                    <span>{nb.sources} sources</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 py-20 text-center">
        <Card className="max-w-3xl mx-auto bg-gradient-to-br from-navy-900 to-navy-700 border-navy-700">
          <CardHeader>
            <CardTitle className="text-3xl text-white mb-2">Ready to build your first notebook?</CardTitle>
            <p className="text-navy-200">
              No signup. No credit card. Just open and go.
            </p>
          </CardHeader>
          <CardContent className="pb-8">
            <Button asChild variant="gold" size="lg">
              <Link href="/notebook/new">
                Start now <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 text-center text-sm text-muted-foreground">
        <p>
          Built by <a href="https://ladestack.in" className="hover:underline">LadeStack</a> ·{" "}
          <a href="https://github.com/Girish-Lade/ladestack-notes" className="hover:underline">Source on GitHub</a> ·{" "}
          MIT License
        </p>
      </footer>
    </div>
  );
}