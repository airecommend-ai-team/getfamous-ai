"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronDown, ChevronUp, Copy, Loader2, Save, Sparkles } from "lucide-react";
import {
  INDUSTRIES,
  RELEASE_TYPES,
  TONES,
  WORD_COUNTS,
} from "@/lib/form-options";

type ClientRow = {
  id: string;
  name: string;
  industry: string;
};

type Hyperlink = { anchor: string; url: string };

const emptyLinks = (): Hyperlink[] =>
  Array.from({ length: 6 }, () => ({ anchor: "", url: "" }));

function GeneratePageInner() {
  const searchParams = useSearchParams();
  const preClient = searchParams.get("clientId");
  const preHeadline = searchParams.get("headline");
  const preTalkingPoints = searchParams.get("talkingPoints");

  const [clients, setClients] = useState<ClientRow[]>([]);
  const [clientMode, setClientMode] = useState<"existing" | "new">("existing");
  const [clientId, setClientId] = useState<string>("");
  const [industry, setIndustry] = useState<string>(INDUSTRIES[0]);
  const [releaseType, setReleaseType] = useState<string>(RELEASE_TYPES[0]);
  const [headline, setHeadline] = useState("");
  const [talkingPoints, setTalkingPoints] = useState("");
  const [quoteName, setQuoteName] = useState("");
  const [quoteTitle, setQuoteTitle] = useState("");
  const [audience, setAudience] = useState("");
  const [ctaUrl, setCtaUrl] = useState("");
  const [hyperlinks, setHyperlinks] = useState<Hyperlink[]>(emptyLinks);
  const [linksOpen, setLinksOpen] = useState(false);
  const [tone, setTone] = useState<string>(TONES[0]);
  const [wordTarget, setWordTarget] = useState<number>(700);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [content, setContent] = useState<string | null>(null);
  const [refineText, setRefineText] = useState("");
  const [refineLoading, setRefineLoading] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  const loadClients = useCallback(async () => {
    const res = await fetch("/api/clients");
    if (!res.ok) return;
    const data = await res.json();
    setClients(data.clients ?? []);
  }, []);

  useEffect(() => {
    void loadClients();
  }, [loadClients]);

  useEffect(() => {
    if (preClient && clients.some((c) => c.id === preClient)) {
      setClientId(preClient);
      setClientMode("existing");
    }
  }, [preClient, clients]);

  useEffect(() => {
    if (preHeadline) setHeadline(preHeadline);
    if (preTalkingPoints) setTalkingPoints(preTalkingPoints);
  }, [preHeadline, preTalkingPoints]);

  const wordCount = useMemo(() => {
    if (!content) return 0;
    const t = content.trim();
    if (!t) return 0;
    return t.split(/\s+/).length;
  }, [content]);

  const charCount = content?.length ?? 0;

  async function runGenerate(body: Record<string, unknown>) {
    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || "Generation failed");
    }
    return data.content as string;
  }

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaveMsg(null);
    if (!headline.trim()) {
      setError("Headline is required.");
      return;
    }
    setLoading(true);
    try {
      const text = await runGenerate({
        mode: "generate",
        industry,
        releaseType,
        headline,
        talkingPoints,
        quoteName,
        quoteTitle,
        audience,
        ctaUrl,
        hyperlinks,
        tone,
        wordCountTarget: wordTarget,
      });
      setContent(text);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function handleRefine() {
    if (!content || !refineText.trim()) return;
    setRefineLoading(true);
    setError(null);
    try {
      const text = await runGenerate({
        mode: "refine",
        industry,
        releaseType,
        headline,
        talkingPoints,
        quoteName,
        quoteTitle,
        audience,
        ctaUrl,
        hyperlinks,
        tone,
        wordCountTarget: wordTarget,
        previousContent: content,
        refineInstruction: refineText.trim(),
      });
      setContent(text);
      setRefineText("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Refine failed");
    } finally {
      setRefineLoading(false);
    }
  }

  async function handleCopy() {
    if (!content) return;
    await navigator.clipboard.writeText(content);
    setSaveMsg("Copied to clipboard.");
    setTimeout(() => setSaveMsg(null), 2500);
  }

  async function handleSaveQueue() {
    if (!content) return;
    setSaveMsg(null);
    const res = await fetch("/api/releases", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientId: clientMode === "existing" && clientId ? clientId : null,
        headline: headline.trim() || "Untitled release",
        type: releaseType,
        content,
        status: "DRAFT",
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "Could not save");
      return;
    }
    setSaveMsg("Saved to queue as draft.");
  }

  function updateLink(i: number, field: keyof Hyperlink, value: string) {
    setHyperlinks((prev) => {
      const next = [...prev];
      next[i] = { ...next[i], [field]: value };
      return next;
    });
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-12">
      <div className="lg:hidden">
        <h1 className="font-display text-2xl font-semibold text-navy">Generate</h1>
      </div>

      <form onSubmit={handleGenerate} className="space-y-6 rounded-xl border border-navy/10 bg-white p-6 shadow-card sm:p-8">
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-navy">Client</label>
            <select
              className="w-full rounded-lg border border-navy/15 bg-white px-3 py-2.5 text-sm"
              value={clientMode === "new" ? "__new__" : clientId}
              onChange={(e) => {
                if (e.target.value === "__new__") {
                  setClientMode("new");
                  setClientId("");
                } else {
                  setClientMode("existing");
                  setClientId(e.target.value);
                }
              }}
            >
              <option value="__new__">New client</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-navy">Industry</label>
            <select
              className="w-full rounded-lg border border-navy/15 px-3 py-2.5 text-sm"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
            >
              {INDUSTRIES.map((i) => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-navy">Release type</label>
          <select
            className="w-full rounded-lg border border-navy/15 px-3 py-2.5 text-sm"
            value={releaseType}
            onChange={(e) => setReleaseType(e.target.value)}
          >
            {RELEASE_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-navy">Headline / main announcement *</label>
          <input
            required
            className="w-full rounded-lg border border-navy/15 px-3 py-2.5 text-sm"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            placeholder="e.g. Acme Co Launches AI-Powered Case Intake Platform"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-navy">Key talking points</label>
          <textarea
            rows={4}
            className="w-full rounded-lg border border-navy/15 px-3 py-2.5 text-sm"
            value={talkingPoints}
            onChange={(e) => setTalkingPoints(e.target.value)}
            placeholder="Milestone metrics, customer impact, what makes the story newsworthy, founder vision…"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-navy">Quote — name</label>
            <input
              className="w-full rounded-lg border border-navy/15 px-3 py-2.5 text-sm"
              value={quoteName}
              onChange={(e) => setQuoteName(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-navy">Quote — title</label>
            <input
              className="w-full rounded-lg border border-navy/15 px-3 py-2.5 text-sm"
              value={quoteTitle}
              onChange={(e) => setQuoteTitle(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-navy">Target audience</label>
          <input
            className="w-full rounded-lg border border-navy/15 px-3 py-2.5 text-sm"
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
            placeholder="e.g. SMB owners in North America evaluating legal tech"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-navy">Website / CTA URL</label>
          <input
            className="w-full rounded-lg border border-navy/15 px-3 py-2.5 text-sm"
            value={ctaUrl}
            onChange={(e) => setCtaUrl(e.target.value)}
            placeholder="https://"
          />
        </div>

        <div className="rounded-lg border border-navy/10 bg-surface/50">
          <button
            type="button"
            className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium text-navy"
            onClick={() => setLinksOpen((o) => !o)}
          >
            Add Hyperlinks (up to 6)
            {linksOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          {linksOpen && (
            <div className="space-y-3 border-t border-navy/10 p-4">
              {hyperlinks.map((link, i) => (
                <div key={i} className="grid gap-2 sm:grid-cols-2">
                  <input
                    placeholder="Anchor text"
                    className="rounded-lg border border-navy/15 px-3 py-2 text-sm"
                    value={link.anchor}
                    onChange={(e) => updateLink(i, "anchor", e.target.value)}
                  />
                  <input
                    placeholder="URL"
                    className="rounded-lg border border-navy/15 px-3 py-2 text-sm"
                    value={link.url}
                    onChange={(e) => updateLink(i, "url", e.target.value)}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-navy">Tone</p>
          <div className="flex flex-wrap gap-2">
            {TONES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTone(t)}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                  tone === t
                    ? "border-gold bg-gold/15 text-navy"
                    : "border-navy/15 text-muted hover:border-gold/50"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-navy">Target length (words)</p>
          <div className="flex flex-wrap gap-2">
            {WORD_COUNTS.map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => setWordTarget(w)}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                  wordTarget === w
                    ? "border-gold bg-gold/15 text-navy"
                    : "border-navy/15 text-muted hover:border-gold/50"
                }`}
              >
                {w}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gold py-3.5 text-sm font-semibold text-navy shadow-soft transition hover:bg-gold/90 disabled:opacity-60 sm:w-auto sm:px-10"
        >
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
          Generate Press Release
        </button>
      </form>

      {content && (
        <div className="space-y-6 rounded-xl border border-navy/10 bg-white p-6 shadow-card sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-semibold text-navy">Preview</h2>
            <p className="text-sm text-muted">
              {wordCount} words · {charCount} characters
            </p>
          </div>
          <div className="max-h-[480px] overflow-y-auto whitespace-pre-wrap rounded-lg border border-navy/10 bg-surface/40 p-4 text-sm leading-relaxed text-navy">
            {content}
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex items-center gap-2 rounded-lg border border-navy/15 px-4 py-2 text-sm font-medium text-navy hover:bg-surface"
            >
              <Copy className="h-4 w-4" />
              Copy
            </button>
            <button
              type="button"
              onClick={() => void handleSaveQueue()}
              className="inline-flex items-center gap-2 rounded-lg border border-navy/15 px-4 py-2 text-sm font-medium text-navy hover:bg-surface"
            >
              <Save className="h-4 w-4" />
              Save to Queue
            </button>
          </div>
          {saveMsg && <p className="text-sm text-emerald-700">{saveMsg}</p>}

          <div className="border-t border-navy/10 pt-6">
            <h3 className="mb-3 text-sm font-semibold text-navy">Refine with AI</h3>
            <input
              className="mb-3 w-full rounded-lg border border-navy/15 px-3 py-2.5 text-sm"
              placeholder="What would you like to change?"
              value={refineText}
              onChange={(e) => setRefineText(e.target.value)}
            />
            <button
              type="button"
              disabled={refineLoading || !refineText.trim()}
              onClick={() => void handleRefine()}
              className="inline-flex items-center gap-2 rounded-lg bg-navy px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy/90 disabled:opacity-50"
            >
              {refineLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Regenerate
            </button>
          </div>
        </div>
      )}

      <p className="text-center text-sm text-muted">
        Need more client profiles?{" "}
        <Link href="/dashboard/clients" className="font-medium text-gold underline-offset-2 hover:underline">
          Manage clients
        </Link>
      </p>
    </div>
  );
}

export default function GeneratePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center text-muted">
          <Loader2 className="h-8 w-8 animate-spin text-gold" />
        </div>
      }
    >
      <GeneratePageInner />
    </Suspense>
  );
}
