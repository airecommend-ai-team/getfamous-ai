import { NextResponse } from "next/server";
import { getOrCreateDbUser } from "@/lib/auth-user";
import { prisma } from "@/lib/prisma";
import { safeJsonParse, sanitizeAnalysisReport, type AnalysisReport } from "@/lib/analysis";
import { generateAnalysisPdf } from "@/lib/generateReport";

type Ctx = { params: { id: string } };

export async function GET(_req: Request, ctx: Ctx) {
  const user = await getOrCreateDbUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const analysis = await prisma.websiteAnalysis.findFirst({
    where: { id: ctx.params.id, userId: user.id },
  });
  if (!analysis) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const parsed = safeJsonParse<AnalysisReport>(analysis.reportData);
  const report = sanitizeAnalysisReport(parsed ?? {});
  const pdfBuffer = await generateAnalysisPdf({
    report,
    url: analysis.url,
    agencyName: user.agencyName || "GetFamous.ai",
    agencyWebsite: user.agencyWebsite,
    footerText: user.reportFooterText,
  });

  return new NextResponse(pdfBuffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="analysis-${analysis.id}.pdf"`,
    },
  });
}
