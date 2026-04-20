import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { safeJsonParse, type AnalysisReport } from "@/lib/analysis";

type Props = {
  params: { clientSlug: string };
  searchParams: { token?: string };
};

function hostFromWebsite(website?: string | null) {
  if (!website) return null;
  try {
    const url = new URL(website.startsWith("http") ? website : `https://${website}`);
    return url.hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

export default async function ClientPortalPage({ params, searchParams }: Props) {
  const client = await prisma.client.findUnique({
    where: { portalSlug: params.clientSlug },
    include: { user: true },
  });
  if (!client || !searchParams.token || searchParams.token !== client.portalToken) {
    notFound();
  }

  const start = new Date();
  start.setDate(1);
  start.setHours(0, 0, 0, 0);

  const releases = await prisma.pressRelease.findMany({
    where: { clientId: client.id, createdAt: { gte: start } },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  const allAnalyses = await prisma.websiteAnalysis.findMany({
    where: { userId: client.userId },
    orderBy: { createdAt: "asc" },
    take: 50,
  });
  const host = hostFromWebsite(client.website);
  const analyses = allAnalyses.filter((a) => {
    if (!host) return true;
    try {
      return new URL(a.url).hostname.replace(/^www\./, "") === host;
    } catch {
      return false;
    }
  });
  const latest = analyses[analyses.length - 1];
  const latestReport = latest ? safeJsonParse<AnalysisReport>(latest.reportData) : null;

  return (
    <div className="min-h-screen bg-surface">
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        <header className="rounded-xl bg-white p-6 shadow-card">
          <h1 className="font-display text-3xl text-navy">{client.name} Client Portal</h1>
          <p className="mt-1 text-muted">Private reporting view for releases and SEO/GEO progress.</p>
        </header>

        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-navy/10 bg-white p-5">
            <p className="text-sm text-muted">Releases this month</p>
            <p className="font-display text-3xl text-gold">{releases.length}</p>
          </div>
          <div className="rounded-xl border border-navy/10 bg-white p-5">
            <p className="text-sm text-muted">Latest SEO score</p>
            <p className="font-display text-3xl text-gold">{latest?.seoScore ?? 0}</p>
          </div>
          <div className="rounded-xl border border-navy/10 bg-white p-5">
            <p className="text-sm text-muted">Latest GEO score</p>
            <p className="font-display text-3xl text-gold">{latest?.geoScore ?? 0}</p>
          </div>
        </section>

        <section className="rounded-xl border border-navy/10 bg-white p-6 shadow-soft">
          <h2 className="font-display text-xl text-navy">SEO/GEO score trend</h2>
          <div className="mt-3 h-36 rounded-lg bg-surface p-3">
            <div className="flex h-full items-end gap-2">
              {analyses.slice(-12).map((a) => (
                <div key={a.id} className="flex-1">
                  <div className="rounded-t bg-gold" style={{ height: `${Math.max(8, a.totalScore)}%` }} />
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-navy/10 bg-white shadow-card">
          <div className="border-b border-navy/10 px-6 py-4">
            <h2 className="font-display text-lg text-navy">Latest press release previews</h2>
          </div>
          <div className="space-y-3 p-6">
            {releases.map((release) => (
              <article key={release.id} className="rounded-lg border border-navy/10 p-4">
                <h3 className="font-medium text-navy">{release.headline}</h3>
                <p className="mt-2 line-clamp-3 text-sm text-muted">{release.content}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-xl bg-navy p-6 text-white">
          <h2 className="font-display text-xl">AI Visibility Assessment</h2>
          <p className="mt-2 text-white/90">{latestReport?.aiVisibilityAssessment ?? "No assessment available yet."}</p>
        </section>

        <footer className="pt-2 text-center text-xs text-muted">
          Powered by {client.user.agencyName || "GetFamous.ai"}
          {" · "}
          <Link className="text-gold hover:underline" href="/">
            Return to site
          </Link>
        </footer>
      </div>
    </div>
  );
}
