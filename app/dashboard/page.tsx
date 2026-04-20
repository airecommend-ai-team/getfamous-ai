import Link from "next/link";
import { currentUser } from "@clerk/nextjs/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getOrCreateDbUser } from "@/lib/auth-user";
import { FileText, Sparkles } from "lucide-react";

type RecentRelease = Prisma.PressReleaseGetPayload<{ include: { client: true } }>;

function statusBadge(status: string) {
  const s = status.toUpperCase();
  if (s === "READY")
    return "bg-gold/15 text-navy ring-1 ring-gold/40";
  if (s === "SUBMITTED") return "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200";
  return "bg-gray-100 text-muted ring-1 ring-gray-200";
}

export default async function DashboardPage() {
  const clerk = await currentUser();
  const user = await getOrCreateDbUser();

  const greeting =
    new Date().getHours() < 12 ? "Good morning" : new Date().getHours() < 18 ? "Good afternoon" : "Good evening";
  const first = clerk?.firstName || "there";

  let releasesThisMonth = 0;
  let totalReleases = 0;
  let activeClients = 0;
  let inQueue = 0;
  let sitesAnalyzed = 0;
  let avgFameScore = 0;
  let recent: RecentRelease[] = [];
  let recentAnalyses: Array<{
    id: string;
    url: string;
    seoScore: number;
    geoScore: number;
    totalScore: number;
    createdAt: Date;
  }> = [];

  if (user) {
    const start = new Date();
    start.setDate(1);
    start.setHours(0, 0, 0, 0);

    [releasesThisMonth, totalReleases, activeClients, inQueue, recent, sitesAnalyzed, recentAnalyses] = await Promise.all([
      prisma.pressRelease.count({
        where: { userId: user.id, createdAt: { gte: start } },
      }),
      prisma.pressRelease.count({ where: { userId: user.id } }),
      prisma.client.count({ where: { userId: user.id } }),
      prisma.pressRelease.count({
        where: { userId: user.id, status: { in: ["DRAFT", "READY"] } },
      }),
      prisma.pressRelease.findMany({
        where: { userId: user.id },
        include: { client: true },
        orderBy: { createdAt: "desc" },
        take: 8,
      }),
      prisma.websiteAnalysis.count({ where: { userId: user.id } }),
      prisma.websiteAnalysis.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
    ]);
    if (recentAnalyses.length) {
      avgFameScore = Math.round(
        recentAnalyses.reduce((sum, row) => sum + row.totalScore, 0) / recentAnalyses.length,
      );
    }
  }

  return (
    <div className="space-y-8">
      <div className="lg:hidden">
        <h1 className="font-display text-2xl font-semibold text-navy">Dashboard</h1>
        <Link
          href="/dashboard/generate"
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gold py-3 text-sm font-semibold text-navy shadow-soft"
        >
          <Sparkles className="h-4 w-4" />
          Generate New Release
        </Link>
      </div>

      <p className="text-lg text-navy">
        {greeting}, <span className="font-semibold">{first}</span>
      </p>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        {[
          { label: "Releases This Month", value: releasesThisMonth },
          { label: "Total Releases", value: totalReleases },
          { label: "Active Clients", value: activeClients },
          { label: "In Queue", value: inQueue },
          { label: "Sites Analyzed", value: sitesAnalyzed },
          { label: "Avg Fame Score", value: avgFameScore },
        ].map((m) => (
          <div
            key={m.label}
            className="rounded-xl border border-navy/10 bg-white p-5 shadow-soft"
          >
            <p className="text-sm text-muted">{m.label}</p>
            <p className="mt-2 font-display text-3xl font-semibold text-gold">{m.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-navy/10 bg-white shadow-card">
        <div className="border-b border-navy/10 px-6 py-4">
          <h2 className="font-display text-lg font-semibold text-navy">Recent analyses</h2>
        </div>
        {recentAnalyses.length === 0 ? (
          <p className="px-6 py-8 text-sm text-muted">No analyses yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-surface text-muted">
                <tr>
                  <th className="px-6 py-3 font-medium">URL</th>
                  <th className="px-6 py-3 font-medium">SEO</th>
                  <th className="px-6 py-3 font-medium">GEO</th>
                  <th className="px-6 py-3 font-medium">Fame</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy/5">
                {recentAnalyses.map((a) => (
                  <tr key={a.id}>
                    <td className="max-w-[260px] truncate px-6 py-3 text-navy">{a.url}</td>
                    <td className="px-6 py-3">{a.seoScore}</td>
                    <td className="px-6 py-3">{a.geoScore}</td>
                    <td className="px-6 py-3 font-semibold text-gold">{a.totalScore}</td>
                    <td className="px-6 py-3 text-muted">{new Date(a.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-3">
                      <a href={`/api/analyses/${a.id}/pdf`} className="text-sm text-gold hover:underline">
                        Download PDF
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-navy/10 bg-white shadow-card">
        <div className="border-b border-navy/10 px-6 py-4">
          <h2 className="font-display text-lg font-semibold text-navy">Recent releases</h2>
        </div>
        {recent.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-surface">
              <FileText className="h-8 w-8 text-gold" />
            </div>
            <p className="max-w-md text-muted">
              No releases yet. Generate your first AI press release and start building authority for your brand.
            </p>
            <Link
              href="/dashboard/generate"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-gold px-6 py-3 text-sm font-semibold text-navy shadow-soft hover:bg-gold/90"
            >
              <Sparkles className="h-4 w-4" />
              Generate a release
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-surface text-muted">
                <tr>
                  <th className="px-6 py-3 font-medium">Client</th>
                  <th className="px-6 py-3 font-medium">Headline</th>
                  <th className="px-6 py-3 font-medium">Type</th>
                  <th className="px-6 py-3 font-medium">Words</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy/5">
                {recent.map((r) => (
                  <tr key={r.id} className="hover:bg-surface/50">
                    <td className="px-6 py-3 text-navy">{r.client?.name ?? "—"}</td>
                    <td className="max-w-[220px] truncate px-6 py-3 text-navy">{r.headline}</td>
                    <td className="px-6 py-3 text-muted">{r.type}</td>
                    <td className="px-6 py-3 text-muted">{r.wordCount}</td>
                    <td className="px-6 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${statusBadge(r.status)}`}
                      >
                        {r.status.toLowerCase()}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-muted">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
