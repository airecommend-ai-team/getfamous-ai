import React from "react";
import { Document, Page, StyleSheet, Text, View, pdf } from "@react-pdf/renderer";
import type { AnalysisReport } from "@/lib/analysis";

const styles = StyleSheet.create({
  page: { padding: 30, fontSize: 11, color: "#0f1f3d" },
  heading: { fontSize: 22, marginBottom: 8, color: "#0f1f3d" },
  subheading: { fontSize: 14, marginBottom: 10 },
  sectionTitle: { fontSize: 15, marginBottom: 8, marginTop: 8, color: "#0f1f3d" },
  card: {
    border: "1 solid #e4e8f1",
    borderRadius: 6,
    padding: 10,
    marginBottom: 10,
    backgroundColor: "#f9fbff",
  },
  row: { flexDirection: "row", gap: 8, marginBottom: 8 },
  scoreBox: {
    flex: 1,
    border: "1 solid #e4e8f1",
    borderRadius: 6,
    padding: 10,
    backgroundColor: "#fff",
  },
  scoreLabel: { fontSize: 9, color: "#52607a" },
  scoreValue: { fontSize: 20, color: "#b38728", marginTop: 4 },
  bullet: { marginBottom: 4 },
  footer: { marginTop: 10, fontSize: 9, color: "#52607a" },
});

function ReportDoc({
  report,
  url,
  dateLabel,
  agencyName,
  agencyWebsite,
  footerText,
  preparedFor,
}: {
  report: AnalysisReport;
  url: string;
  dateLabel: string;
  agencyName: string;
  agencyWebsite?: string | null;
  footerText?: string | null;
  preparedFor?: string;
}) {
  const categories = [
    ["On-Page SEO", report.scores.onPage, report.sections.onPage] as const,
    ["Content Quality", report.scores.content, report.sections.content] as const,
    ["Technical SEO", report.scores.technical, report.sections.technical] as const,
    ["Authority & Trust", report.scores.authority, report.sections.authority] as const,
    ["GEO / AI Citation Readiness", report.scores.geo, report.sections.geo] as const,
  ];

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.heading}>{agencyName}</Text>
        <Text style={styles.subheading}>SEO & GEO Performance Report</Text>
        <View style={styles.card}>
          <Text>Website analyzed: {url}</Text>
          <Text>Date generated: {dateLabel}</Text>
          <Text>Prepared for: {preparedFor || "Client"}</Text>
        </View>
        <Text style={styles.footer}>Powered by GetFamous.ai</Text>
      </Page>

      <Page size="A4" style={styles.page}>
        <Text style={styles.sectionTitle}>Score Overview</Text>
        <View style={styles.row}>
          <View style={styles.scoreBox}>
            <Text style={styles.scoreLabel}>SEO Score</Text>
            <Text style={styles.scoreValue}>{report.scores.seoTotal}</Text>
          </View>
          <View style={styles.scoreBox}>
            <Text style={styles.scoreLabel}>GEO Score</Text>
            <Text style={styles.scoreValue}>{report.scores.geoTotal * 5}</Text>
          </View>
          <View style={styles.scoreBox}>
            <Text style={styles.scoreLabel}>Overall Fame Score</Text>
            <Text style={styles.scoreValue}>{report.scores.total}</Text>
          </View>
        </View>
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Executive Summary</Text>
          <Text>{report.executiveSummary}</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>AI Visibility Assessment</Text>
          <Text>{report.aiVisibilityAssessment}</Text>
        </View>
      </Page>

      {categories.map(([name, score, section]) => (
        <Page size="A4" style={styles.page} key={name}>
          <Text style={styles.sectionTitle}>
            {name} - {score}/20
          </Text>
          <View style={styles.card}>
            <Text style={styles.subheading}>What&apos;s working</Text>
            {section.found.map((item) => (
              <Text style={styles.bullet} key={item}>
                - {item}
              </Text>
            ))}
          </View>
          <View style={styles.card}>
            <Text style={styles.subheading}>What&apos;s missing</Text>
            {section.missing.map((item) => (
              <Text style={styles.bullet} key={item}>
                - {item}
              </Text>
            ))}
          </View>
          <View style={styles.card}>
            <Text style={styles.subheading}>Recommendations</Text>
            {section.recommendations.map((item, idx) => (
              <Text style={styles.bullet} key={`${item.text}-${idx}`}>
                - [{item.priority}] {item.text}
              </Text>
            ))}
          </View>
        </Page>
      ))}

      <Page size="A4" style={styles.page}>
        <Text style={styles.sectionTitle}>Quick wins checklist</Text>
        {report.quickWins.map((win) => (
          <Text style={styles.bullet} key={win}>
            - [ ] {win}
          </Text>
        ))}
        <Text style={styles.sectionTitle}>Strategic roadmap</Text>
        {report.strategicWins.map((win) => (
          <Text style={styles.bullet} key={win}>
            - {win}
          </Text>
        ))}
        <View style={styles.card}>
          <Text>Next Steps: Schedule your press releases with GetFamous.ai.</Text>
        </View>
        <Text style={styles.footer}>
          {agencyWebsite ? `Website: ${agencyWebsite}` : ""}
          {footerText ? `  ${footerText}` : ""}
        </Text>
      </Page>
    </Document>
  );
}

export async function generateAnalysisPdf(args: {
  report: AnalysisReport;
  url: string;
  agencyName: string;
  agencyWebsite?: string | null;
  footerText?: string | null;
  preparedFor?: string;
}) {
  const blob = await pdf(
    <ReportDoc
      report={args.report}
      url={args.url}
      dateLabel={new Date().toLocaleDateString()}
      agencyName={args.agencyName}
      agencyWebsite={args.agencyWebsite}
      footerText={args.footerText}
      preparedFor={args.preparedFor}
    />,
  ).toBlob();
  return Buffer.from(await blob.arrayBuffer());
}
