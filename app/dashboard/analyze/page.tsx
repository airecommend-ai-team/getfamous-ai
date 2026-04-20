"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import type { AnalysisReport } from "@/lib/analysis";

const stages = [
  "Fetching website...",
  "Analyzing SEO signals...",
  "Checking GEO readiness...",
  "Generating recommendations...",
];

type SavedAnalysis = { id: string };

function scoreColor(score: number) {
  if (score >= 80) return "text-emerald-600";
  if (score >= 50) return "text-gold";
  return "text-red-600";
}

function ScoreDial({ label, score, big = false }: { label: string; score: number; big?: boolean }) {
  const pct = Math.max(0, Math.min(100, score));
  return (
    <div className={`rounded-2xl border border-navy/10 bg-white p-6 text-center shadow-soft ${big ? "col-span-2" : ""}`}>
      <p className="text-sm font-medium text-muted">{label}</p>
      <div className="mx-auto mt-3 flex h-28 w-28 items-center justify-center rounded-full border-8 border-navy/10">
        <span className={`font-display ${big ? "text-5xl" : "text-4xl"} ${scoreColor(score)}`}>{pct}</span>
      </div>
    </div>
  );
}

function SectionCard({
  title,
  score,
  section,
}: {
  title: string;
  score: number;
  section: AnalysisReport["sections"]["onPage"];
}) {
  return (
    <details className="group rounded-xl border border-navy/10 bg-white p-5 shadow-soft open:shadow-card" open>
      <summary className="flex cursor-pointer list-none items-center justify-between">
        <div>
          <h3 className="font-display text-lg text-navy">{title}</h3>
          <p className="text-sm text-muted">{score}/20</p>
        </div>
        <div className="h-2 w-36 overflow-hidden rounded-full bg-navy/10">
          <div className="h-full bg-gold transition-all" style={{ width: `${(score / 20) * 100}%` }} />
        </div>
      </summary>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div>
          <p className="mb-2 text-sm font-semibold text-emerald-700">What&apos;s working</p>
          <ul className="space-y-1 text-sm text-navy">
            {section.found.map((x) => (
              <li key={x}>✅ {x}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-2 text-sm font-semibold text-red-700">What&apos;s missing</p>
          <ul className="space-y-1 text-sm text-navy">
            {section.missing.map((x) => (
              <li key={x}>❌ {x}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-2 text-sm font-semibold text-gold">Recommendations</p>
          <ul className="space-y-2 text-sm text-navy">
            {section.recommendations.map((x, i) => (
              <li key={`${x.text}-${i}`} className="rounded-lg bg-surface p-2">
                💡 {x.text}{" "}
                <span className="ml-1 rounded-full bg-navy px-1.5 py-0.5 text-xs text-white">{x.priority}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </details>
  );
}

export default function AnalyzePage() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<SavedAnalysis | null>(null);
  const [competitorUrl, setCompetitorUrl] = useState("");
  const [competitor, setCompetitor] = useState<AnalysisReport | null>(null);
  const [comparing, setComparing] = useState(false);

  const talkPoints = useMemo(() => (report?.quickWins ?? []).join("\n"), [report]);

  async function run(urlToAnalyze: string) {
    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: urlToAnalyze }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Analysis failed");
    return data.report as AnalysisReport;
  }

  async function analyze() {
    setError(null);
    setLoading(true);
    setSaved(null);
    setStageIndex(0);
    const timer = setInterval(() => setStageIndex((v) => (v + 1) % stages.length), 1300);
    try {
      const next = await run(url);
      setReport(next);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analysis failed");
    } finally {
      clearInterval(timer);
      setLoading(false);
      setStageIndex(stages.length - 1);
    }
  }

  async function compare() {
    setComparing(true);
    try {
      const next = await run(competitorUrl);
      setCompetitor(next);
    } finally {
      setComparing(false);
    }
  }

  async function saveReport() {
    if (!report) return;
    const res = await fetch("/api/analyses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url, report }),
    });
    const data = await res.json();
    if (res.ok) setSaved(data.analysis);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-navy">Website Analyzer</h1>
        <p className="mt-1 text-muted">Analyze any website for SEO and AI citation readiness (GEO)</p>
      </div>

      <div className="rounded-2xl border border-navy/10 bg-white p-6 shadow-card">
        <label className="mb-2 block text-sm font-medium text-navy">Enter website URL to analyze</label>
        <input
          className="w-full rounded-xl border border-navy/15 px-4 py-3 text-sm"
          placeholder="https://yourwebsite.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <button
          type="button"
          disabled={loading || !url.trim()}
          onClick={() => void analyze()}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gold px-6 py-3 font-semibold text-navy shadow-soft hover:bg-gold/90 disabled:opacity-60"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Analyze Website
        </button>
        {loading && (
          <div className="mt-4 rounded-xl border border-navy/10 bg-surface p-4">
            <p className="text-sm text-navy">{stages[stageIndex]}</p>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-navy/10">
              <div className="h-full bg-gold transition-all" style={{ width: `${((stageIndex + 1) / stages.length) * 100}%` }} />
            </div>
          </div>
        )}
        {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
      </div>

      {report && (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <ScoreDial label="SEO Score" score={report.scores.seoTotal} />
            <ScoreDial label="GEO Score" score={report.scores.geoTotal * 5} />
            <ScoreDial label="Your Fame Score" score={report.scores.total} big />
          </div>

          <div className="rounded-xl bg-navy p-6 text-white shadow-card">
            <h2 className="font-display text-xl">Executive Summary</h2>
            <p className="mt-2 text-white/90">{report.executiveSummary}</p>
          </div>

          <div className="rounded-xl border border-gold/40 bg-gold/10 p-6 shadow-soft">
            <h2 className="font-display text-xl text-navy">AI Visibility Assessment</h2>
            <p className="mt-2 text-navy">{report.aiVisibilityAssessment}</p>
          </div>

          <div className="space-y-4">
            <SectionCard title="On-Page SEO" score={report.scores.onPage} section={report.sections.onPage} />
            <SectionCard title="Content Quality" score={report.scores.content} section={report.sections.content} />
            <SectionCard title="Technical SEO" score={report.scores.technical} section={report.sections.technical} />
            <SectionCard title="Authority Signals" score={report.scores.authority} section={report.sections.authority} />
            <SectionCard title="GEO / AI Readiness" score={report.scores.geo} section={report.sections.geo} />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl bg-gold/20 p-5">
              <h3 className="font-display text-lg text-navy">Fix These First</h3>
              <ul className="mt-2 space-y-1 text-sm text-navy">
                {report.quickWins.map((w) => (
                  <li key={w}>- {w}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl bg-navy p-5 text-white">
              <h3 className="font-display text-lg">Long Term Growth</h3>
              <ul className="mt-2 space-y-1 text-sm text-white/90">
                {report.strategicWins.map((w) => (
                  <li key={w}>- {w}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void saveReport()}
              className="rounded-lg border border-navy/20 bg-white px-4 py-2 text-sm font-medium text-navy"
            >
              Save Report
            </button>
            {saved && (
              <a
                href={`/api/analyses/${saved.id}/pdf`}
                className="rounded-lg border border-navy/20 bg-white px-4 py-2 text-sm font-medium text-navy"
              >
                Generate PDF Report
              </a>
            )}
            <Link
              href={`/dashboard/generate?headline=${encodeURIComponent(
                "Company Announces Major Website and Digital Presence Upgrade",
              )}&talkingPoints=${encodeURIComponent(talkPoints)}`}
              className="rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-navy"
            >
              Generate Press Release to Fix This
            </Link>
          </div>

          <div className="rounded-2xl border border-navy/10 bg-white p-6 shadow-card">
            <h2 className="font-display text-xl text-navy">Compare with Competitor</h2>
            <div className="mt-3 flex flex-wrap gap-3">
              <input
                className="min-w-[280px] flex-1 rounded-xl border border-navy/15 px-4 py-3 text-sm"
                placeholder="https://competitor.com"
                value={competitorUrl}
                onChange={(e) => setCompetitorUrl(e.target.value)}
              />
              <button
                type="button"
                onClick={() => void compare()}
                disabled={!competitorUrl || comparing}
                className="rounded-lg bg-gold px-4 py-2 font-semibold text-navy disabled:opacity-60"
              >
                {comparing ? "Comparing..." : "Compare"}
              </button>
            </div>
            {competitor && (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead className="bg-surface text-muted">
                    <tr>
                      <th className="px-3 py-2">Category</th>
                      <th className="px-3 py-2">Your Site</th>
                      <th className="px-3 py-2">Competitor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-navy/10">
                    {[
                      ["On-Page", report.scores.onPage, competitor.scores.onPage],
                      ["Content", report.scores.content, competitor.scores.content],
                      ["Technical", report.scores.technical, competitor.scores.technical],
                      ["Authority", report.scores.authority, competitor.scores.authority],
                      ["GEO", report.scores.geo, competitor.scores.geo],
                    ].map(([name, mine, theirs]) => (
                      <tr key={String(name)}>
                        <td className="px-3 py-2 text-navy">{name}</td>
                        <td className="px-3 py-2">{String(mine)}</td>
                        <td className="px-3 py-2">{String(theirs)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-3 text-sm text-navy">
                  You are behind on:{" "}
                  {[
                    ["On-Page", report.scores.onPage < competitor.scores.onPage],
                    ["Content", report.scores.content < competitor.scores.content],
                    ["Technical", report.scores.technical < competitor.scores.technical],
                    ["Authority", report.scores.authority < competitor.scores.authority],
                    ["GEO", report.scores.geo < competitor.scores.geo],
                  ]
                    .filter(([, behind]) => behind)
                    .map(([name]) => name)
                    .join(", ") || "None"}
                </p>
                <p className="mt-1 text-sm text-navy">
                  You lead on:{" "}
                  {[
                    ["On-Page", report.scores.onPage > competitor.scores.onPage],
                    ["Content", report.scores.content > competitor.scores.content],
                    ["Technical", report.scores.technical > competitor.scores.technical],
                    ["Authority", report.scores.authority > competitor.scores.authority],
                    ["GEO", report.scores.geo > competitor.scores.geo],
                  ]
                    .filter(([, lead]) => lead)
                    .map(([name]) => name)
                    .join(", ") || "None"}
                </p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
