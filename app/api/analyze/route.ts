import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { getOrCreateDbUser } from "@/lib/auth-user";
import {
  emptyReport,
  extractJsonObject,
  safeJsonParse,
  sanitizeAnalysisReport,
  type AnalysisReport,
} from "@/lib/analysis";

const SYSTEM_PROMPT = `You are an expert SEO and GEO (Generative Engine Optimization)
analyst. Analyze the provided website HTML and content.

Score each category from 0-20 (total 100 points):

1. ON-PAGE SEO (0-20): Title tag optimization, meta description,
H1 tag, keyword usage, image alt text, internal linking

2. CONTENT QUALITY (0-20): Word count adequacy, readability,
semantic richness, specificity, freshness signals

3. TECHNICAL SEO (0-20): HTTPS, mobile-friendliness signals,
page structure, schema markup, canonical signals

4. AUTHORITY & TRUST (0-20): About page, team info, contact
details, physical address, social proof, credentials,
privacy policy

5. GEO / AI CITATION READINESS (0-20): Entity clarity,
factual density, specific statistics, FAQ content,
structured data, clear business description that AI
systems can cite, answers to common questions in the niche

For each category provide:
- Score (number)
- What was found (2-3 bullet points)
- What is missing (2-3 bullet points)
- Top 3 specific recommendations with priority (High/Med/Low)

Also provide:
- Top 3 quick wins (can be fixed in under 1 hour)
- Top 3 strategic wins (longer term, highest impact)
- One paragraph executive summary
- AI Visibility Assessment: 'Based on this website, here is
how likely AI systems are to cite this business and why:'

Return as valid JSON with this exact structure:
{
scores: {
onPage: number,
content: number,
technical: number,
authority: number,
geo: number,
total: number,
seoTotal: number,
geoTotal: number
},
sections: {
onPage: { found: string[], missing: string[],
recommendations: [{text: string, priority: string}] },
content: { found: string[], missing: string[],
recommendations: [{text: string, priority: string}] },
technical: { found: string[], missing: string[],
recommendations: [{text: string, priority: string}] },
authority: { found: string[], missing: string[],
recommendations: [{text: string, priority: string}] },
geo: { found: string[], missing: string[],
recommendations: [{text: string, priority: string}] }
},
quickWins: string[],
strategicWins: string[],
executiveSummary: string,
aiVisibilityAssessment: string
}`;

export async function POST(req: Request) {
  const user = await getOrCreateDbUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return NextResponse.json({ error: "ANTHROPIC_API_KEY is not configured" }, { status: 500 });

  let body: { url?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const url = body.url?.trim();
  if (!url) {
    return NextResponse.json({ error: "url is required" }, { status: 400 });
  }

  let html = "";
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "GetFamous.ai Analyzer Bot (+https://getfamous.ai)",
      },
      cache: "no-store",
    });
    html = await res.text();
  } catch (error) {
    return NextResponse.json(
      { error: "Could not fetch URL for analysis", details: error instanceof Error ? error.message : String(error) },
      { status: 400 },
    );
  }

  const anthropic = new Anthropic({ apiKey: key });
  try {
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      system: SYSTEM_PROMPT,
      max_tokens: 4000,
      messages: [
        {
          role: "user",
          content: `URL: ${url}\n\nHTML:\n${html.slice(0, 120000)}`,
        },
      ],
    });
    const textBlock = message.content.find((b) => b.type === "text");
    const raw = textBlock && textBlock.type === "text" ? textBlock.text : "";
    const parsed = safeJsonParse<AnalysisReport>(extractJsonObject(raw));
    const report = sanitizeAnalysisReport(parsed ?? emptyReport);
    return NextResponse.json({ report });
  } catch (e: unknown) {
    const err = e as { message?: string; status?: number };
    return NextResponse.json(
      { error: err.message ?? "Analysis failed" },
      { status: err.status && err.status >= 400 && err.status < 600 ? err.status : 500 },
    );
  }
}
