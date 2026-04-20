export type AnalysisPriority = "High" | "Med" | "Low";

export type AnalysisSection = {
  found: string[];
  missing: string[];
  recommendations: Array<{ text: string; priority: AnalysisPriority | string }>;
};

export type AnalysisScores = {
  onPage: number;
  content: number;
  technical: number;
  authority: number;
  geo: number;
  total: number;
  seoTotal: number;
  geoTotal: number;
};

export type AnalysisReport = {
  scores: AnalysisScores;
  sections: {
    onPage: AnalysisSection;
    content: AnalysisSection;
    technical: AnalysisSection;
    authority: AnalysisSection;
    geo: AnalysisSection;
  };
  quickWins: string[];
  strategicWins: string[];
  executiveSummary: string;
  aiVisibilityAssessment: string;
};

export const emptyReport: AnalysisReport = {
  scores: {
    onPage: 0,
    content: 0,
    technical: 0,
    authority: 0,
    geo: 0,
    total: 0,
    seoTotal: 0,
    geoTotal: 0,
  },
  sections: {
    onPage: { found: [], missing: [], recommendations: [] },
    content: { found: [], missing: [], recommendations: [] },
    technical: { found: [], missing: [], recommendations: [] },
    authority: { found: [], missing: [], recommendations: [] },
    geo: { found: [], missing: [], recommendations: [] },
  },
  quickWins: [],
  strategicWins: [],
  executiveSummary: "",
  aiVisibilityAssessment: "",
};

export function clampScore(value: number, min = 0, max = 20): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function safeJsonParse<T>(value: string): T | null {
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

export function extractJsonObject(text: string): string {
  const trimmed = text.trim();
  if (trimmed.startsWith("{") && trimmed.endsWith("}")) return trimmed;
  const first = text.indexOf("{");
  const last = text.lastIndexOf("}");
  if (first >= 0 && last > first) return text.slice(first, last + 1);
  return "{}";
}

export function sanitizeAnalysisReport(input: Partial<AnalysisReport>): AnalysisReport {
  const onPage = clampScore(Number(input.scores?.onPage ?? 0));
  const content = clampScore(Number(input.scores?.content ?? 0));
  const technical = clampScore(Number(input.scores?.technical ?? 0));
  const authority = clampScore(Number(input.scores?.authority ?? 0));
  const geo = clampScore(Number(input.scores?.geo ?? 0));
  const seoTotal = onPage + content + technical + authority;
  const geoTotal = geo;
  const total = Math.round((seoTotal + geoTotal) / 5);

  const normalizeSection = (s: Partial<AnalysisSection> | undefined): AnalysisSection => ({
    found: Array.isArray(s?.found) ? s!.found.slice(0, 8).map(String) : [],
    missing: Array.isArray(s?.missing) ? s!.missing.slice(0, 8).map(String) : [],
    recommendations: Array.isArray(s?.recommendations)
      ? s!.recommendations.slice(0, 6).map((r) => ({
          text: String(r?.text ?? ""),
          priority: String(r?.priority ?? "Med"),
        }))
      : [],
  });

  return {
    scores: { onPage, content, technical, authority, geo, total, seoTotal, geoTotal },
    sections: {
      onPage: normalizeSection(input.sections?.onPage),
      content: normalizeSection(input.sections?.content),
      technical: normalizeSection(input.sections?.technical),
      authority: normalizeSection(input.sections?.authority),
      geo: normalizeSection(input.sections?.geo),
    },
    quickWins: Array.isArray(input.quickWins) ? input.quickWins.slice(0, 3).map(String) : [],
    strategicWins: Array.isArray(input.strategicWins) ? input.strategicWins.slice(0, 3).map(String) : [],
    executiveSummary: String(input.executiveSummary ?? ""),
    aiVisibilityAssessment: String(input.aiVisibilityAssessment ?? ""),
  };
}
