import { NextResponse } from "next/server";
import { getOrCreateDbUser } from "@/lib/auth-user";
import { prisma } from "@/lib/prisma";
import { sanitizeAnalysisReport, type AnalysisReport } from "@/lib/analysis";

export async function GET(req: Request) {
  const user = await getOrCreateDbUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const clientId = searchParams.get("clientId");
  const analyses = await prisma.websiteAnalysis.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const clients = await prisma.client.findMany({
    where: { userId: user.id },
    select: { id: true, name: true, website: true },
  });
  const clientByHost = new Map(
    clients
      .filter((c) => c.website)
      .map((c) => {
        try {
          const host = new URL(c.website!.startsWith("http") ? c.website! : `https://${c.website}`).hostname;
          return [host.replace(/^www\./, ""), c] as const;
        } catch {
          return ["", c] as const;
        }
      })
      .filter(([host]) => host),
  );

  const rows = analyses
    .map((a) => {
      let matchedClientId: string | null = null;
      try {
        const host = new URL(a.url).hostname.replace(/^www\./, "");
        matchedClientId = clientByHost.get(host)?.id ?? null;
      } catch {
        matchedClientId = null;
      }
      return { ...a, clientId: matchedClientId };
    })
    .filter((a) => !clientId || a.clientId === clientId);

  return NextResponse.json({ analyses: rows });
}

export async function POST(req: Request) {
  const user = await getOrCreateDbUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: { url?: string; report?: AnalysisReport };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!body.url || !body.report) {
    return NextResponse.json({ error: "url and report are required" }, { status: 400 });
  }
  const report = sanitizeAnalysisReport(body.report);

  const saved = await prisma.websiteAnalysis.create({
    data: {
      userId: user.id,
      url: body.url,
      seoScore: report.scores.seoTotal,
      geoScore: report.scores.geoTotal * 5,
      totalScore: report.scores.total,
      reportData: JSON.stringify(report),
    },
  });
  return NextResponse.json({ analysis: saved });
}
