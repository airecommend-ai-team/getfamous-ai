"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type AnalysisRow = {
  id: string;
  url: string;
  seoScore: number;
  geoScore: number;
  totalScore: number;
  createdAt: string;
  clientId: string | null;
};

type Client = { id: string; name: string };

export default function ReportsPage() {
  const [rows, setRows] = useState<AnalysisRow[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [clientId, setClientId] = useState("");
  const [compareA, setCompareA] = useState("");
  const [compareB, setCompareB] = useState("");

  const load = useCallback(async () => {
    const [aRes, cRes] = await Promise.all([
      fetch(`/api/analyses${clientId ? `?clientId=${clientId}` : ""}`),
      fetch("/api/clients"),
    ]);
    const aData = await aRes.json();
    const cData = await cRes.json();
    if (aRes.ok) setRows(aData.analyses ?? []);
    if (cRes.ok) setClients((cData.clients ?? []).map((c: Client) => ({ id: c.id, name: c.name })));
  }, [clientId]);

  useEffect(() => {
    void load();
  }, [load]);

  const a = rows.find((r) => r.id === compareA);
  const b = rows.find((r) => r.id === compareB);
  const delta = useMemo(() => {
    if (!a || !b) return null;
    return {
      seo: b.seoScore - a.seoScore,
      geo: b.geoScore - a.geoScore,
      total: b.totalScore - a.totalScore,
    };
  }, [a, b]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-navy">Reports</h1>
        <p className="text-muted">Saved SEO/GEO analyses and PDF downloads</p>
      </div>

      <div className="rounded-xl border border-navy/10 bg-white p-4">
        <label className="text-sm text-muted">Client filter</label>
        <select className="mt-1 w-full rounded border border-navy/15 px-3 py-2 text-sm" value={clientId} onChange={(e) => setClientId(e.target.value)}>
          <option value="">All clients</option>
          {clients.map((c) => (
            <option value={c.id} key={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-navy/10 bg-white shadow-card">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-surface text-muted">
            <tr>
              <th className="px-4 py-3">URL</th>
              <th className="px-4 py-3">SEO</th>
              <th className="px-4 py-3">GEO</th>
              <th className="px-4 py-3">Fame</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="max-w-[260px] truncate px-4 py-3 text-navy">{r.url}</td>
                <td className="px-4 py-3">{r.seoScore}</td>
                <td className="px-4 py-3">{r.geoScore}</td>
                <td className="px-4 py-3 font-semibold text-gold">{r.totalScore}</td>
                <td className="px-4 py-3 text-muted">{new Date(r.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  <a className="rounded border border-navy/20 px-2 py-1 text-xs" href={`/api/analyses/${r.id}/pdf`}>
                    Download PDF
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rounded-xl border border-navy/10 bg-white p-4 shadow-soft">
        <h2 className="font-display text-lg text-navy">Compare two reports</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <select className="rounded border border-navy/15 px-3 py-2 text-sm" value={compareA} onChange={(e) => setCompareA(e.target.value)}>
            <option value="">Select baseline report</option>
            {rows.map((r) => (
              <option value={r.id} key={r.id}>
                {new Date(r.createdAt).toLocaleDateString()} - {r.url}
              </option>
            ))}
          </select>
          <select className="rounded border border-navy/15 px-3 py-2 text-sm" value={compareB} onChange={(e) => setCompareB(e.target.value)}>
            <option value="">Select newer report</option>
            {rows.map((r) => (
              <option value={r.id} key={r.id}>
                {new Date(r.createdAt).toLocaleDateString()} - {r.url}
              </option>
            ))}
          </select>
        </div>
        {delta && (
          <div className="mt-3 rounded-lg bg-surface p-3 text-sm text-navy">
            Before/After change - SEO: {delta.seo >= 0 ? "+" : ""}
            {delta.seo}, GEO: {delta.geo >= 0 ? "+" : ""}
            {delta.geo}, Fame: {delta.total >= 0 ? "+" : ""}
            {delta.total}
          </div>
        )}
      </div>
    </div>
  );
}
