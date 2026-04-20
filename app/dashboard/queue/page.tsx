"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Copy, Loader2, Trash2 } from "lucide-react";

type Release = {
  id: string;
  headline: string;
  type: string;
  wordCount: number;
  status: string;
  scheduledDate: string | null;
  createdAt: string;
  client: { name: string } | null;
  distributions?: Array<{ sites: string; submittedAt: string }>;
};

const tabs = ["All", "Draft", "Ready", "Submitted"] as const;
const distributionOptions = [
  "PRwire",
  "EIN Presswire",
  "PR.com",
  "IssueWire",
  "OpenPR",
  "PRLog",
  "24-7 Press Release",
  "Business Wire",
];

function badgeClass(status: string) {
  const s = status.toUpperCase();
  if (s === "READY") return "bg-gold/15 text-navy ring-gold/30";
  if (s === "SUBMITTED") return "bg-emerald-50 text-emerald-800 ring-emerald-200";
  return "bg-gray-100 text-muted ring-gray-200";
}

export default function QueuePage() {
  const [releases, setReleases] = useState<Release[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<(typeof tabs)[number]>("All");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [distributionRelease, setDistributionRelease] = useState<Release | null>(null);
  const [distributionSites, setDistributionSites] = useState<string[]>([]);
  const [customSite, setCustomSite] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/releases");
    const data = await res.json();
    if (res.ok) setReleases(data.releases ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    if (tab === "All") return releases;
    return releases.filter((r) => r.status.toUpperCase() === tab.toUpperCase());
  }, [releases, tab]);

  async function patchStatus(id: string, status: string) {
    await fetch(`/api/releases/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (status === "SUBMITTED") {
      const row = releases.find((r) => r.id === id);
      if (row) {
        setDistributionRelease(row);
        setDistributionSites([]);
        setCustomSite("");
      }
    }
    void load();
  }

  async function saveDistribution() {
    if (!distributionRelease) return;
    const sites = [...distributionSites, ...(customSite.trim() ? [customSite.trim()] : [])];
    if (sites.length > 0) {
      await fetch("/api/distributions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ releaseId: distributionRelease.id, sites }),
      });
    }
    setDistributionRelease(null);
    setDistributionSites([]);
    setCustomSite("");
    void load();
  }

  async function remove(id: string) {
    await fetch(`/api/releases/${id}`, { method: "DELETE" });
    setSelected((s) => {
      const n = new Set(s);
      n.delete(id);
      return n;
    });
    void load();
  }

  async function bulkDelete() {
    if (selected.size === 0) return;
    await Promise.all(Array.from(selected).map((id) => fetch(`/api/releases/${id}`, { method: "DELETE" })));
    setSelected(new Set());
    void load();
  }

  function toggle(id: string) {
    setSelected((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  }

  function toggleAll() {
    if (selected.size === filtered.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(filtered.map((r) => r.id)));
    }
  }

  async function copyContent(id: string) {
    const r = releases.find((x) => x.id === id);
    if (!r) return;
    const full = await fetch("/api/releases").then((res) => res.json());
    const row = full.releases?.find((x: Release & { content?: string }) => x.id === id);
    const text = row?.content ?? "";
    if (text) await navigator.clipboard.writeText(text);
  }

  const monthStart = useMemo(() => {
    const d = new Date();
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const touchpoints = useMemo(() => {
    return releases.reduce((sum, release) => {
      const dist = release.distributions?.[0];
      if (!dist) return sum;
      if (new Date(dist.submittedAt) < monthStart) return sum;
      try {
        return sum + (JSON.parse(dist.sites) as string[]).length;
      } catch {
        return sum;
      }
    }, 0);
  }, [releases, monthStart]);

  const topChannels = useMemo(() => {
    const counts = new Map<string, number>();
    releases.forEach((release) => {
      const dist = release.distributions?.[0];
      if (!dist) return;
      if (new Date(dist.submittedAt) < monthStart) return;
      try {
        (JSON.parse(dist.sites) as string[]).forEach((site) => {
          counts.set(site, (counts.get(site) ?? 0) + 1);
        });
      } catch {
        // ignore malformed historical row
      }
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [releases, monthStart]);

  return (
    <>
    <div className="space-y-6">
      <div className="lg:hidden">
        <h1 className="font-display text-2xl font-semibold text-navy">Queue</h1>
      </div>

      <div className="rounded-xl border border-gold/30 bg-gold/5 p-4 text-sm text-navy shadow-soft">
        <p className="font-medium text-navy">Ready to submit?</p>
        <p className="mt-1 text-muted">
          Copy your release and paste it into{" "}
          <a
            href="https://prwire.com"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-gold underline-offset-2 hover:underline"
          >
            PRwire.com
          </a>{" "}
          — takes under 2 minutes.
        </p>
      </div>

      <div className="grid gap-4 rounded-xl border border-navy/10 bg-white p-4 shadow-soft md:grid-cols-2">
        <div>
          <p className="text-sm text-muted">Total distribution touchpoints this month</p>
          <p className="font-display text-3xl text-gold">{touchpoints}</p>
        </div>
        <div>
          <p className="mb-2 text-sm text-muted">Most used channels</p>
          <div className="space-y-2">
            {topChannels.length === 0 ? (
              <p className="text-sm text-muted">No submissions tracked yet.</p>
            ) : (
              topChannels.map(([name, count]) => (
                <div key={name}>
                  <div className="mb-1 flex justify-between text-xs text-navy">
                    <span>{name}</span>
                    <span>{count}</span>
                  </div>
                  <div className="h-2 rounded-full bg-navy/10">
                    <div className="h-2 rounded-full bg-gold" style={{ width: `${Math.min(100, count * 18)}%` }} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-navy/10 pb-4">
        {tabs.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              tab === t ? "bg-navy text-white" : "bg-white text-muted ring-1 ring-navy/10 hover:text-navy"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {selected.size > 0 && (
        <div className="flex items-center gap-3 rounded-lg border border-navy/10 bg-white px-4 py-3 shadow-soft">
          <span className="text-sm text-muted">{selected.size} selected</span>
          <button
            type="button"
            onClick={() => void bulkDelete()}
            className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-sm font-medium text-red-800 hover:bg-red-100"
          >
            <Trash2 className="h-4 w-4" />
            Bulk delete
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-navy/10 bg-white shadow-card">
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-gold" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <p className="max-w-md text-muted">No releases in this view yet.</p>
            <Link
              href="/dashboard/generate"
              className="mt-6 rounded-lg bg-gold px-6 py-3 text-sm font-semibold text-navy"
            >
              Generate a release
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-surface text-muted">
                <tr>
                  <th className="w-10 px-3 py-3">
                    <input
                      type="checkbox"
                      checked={selected.size === filtered.length && filtered.length > 0}
                      onChange={toggleAll}
                      aria-label="Select all"
                    />
                  </th>
                  <th className="px-3 py-3 font-medium">Client</th>
                  <th className="px-3 py-3 font-medium">Headline</th>
                  <th className="px-3 py-3 font-medium">Type</th>
                  <th className="px-3 py-3 font-medium">Words</th>
                  <th className="px-3 py-3 font-medium">Date</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-3 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy/5">
                {filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-surface/40">
                    <td className="px-3 py-3">
                      <input
                        type="checkbox"
                        checked={selected.has(r.id)}
                        onChange={() => toggle(r.id)}
                        aria-label={`Select ${r.headline}`}
                      />
                    </td>
                    <td className="px-3 py-3 text-navy">{r.client?.name ?? "—"}</td>
                    <td className="max-w-[200px] truncate px-3 py-3 text-navy">{r.headline}</td>
                    <td className="px-3 py-3 text-muted">{r.type}</td>
                    <td className="px-3 py-3 text-muted">{r.wordCount}</td>
                    <td className="px-3 py-3 text-muted">{new Date(r.createdAt).toLocaleDateString()}</td>
                    <td className="px-3 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ring-1 ${badgeClass(r.status)}`}
                      >
                        {r.status.toLowerCase()}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-1">
                        <button
                          type="button"
                          className="rounded border border-navy/10 px-2 py-1 text-xs hover:bg-surface"
                          onClick={() => void copyContent(r.id)}
                        >
                          <Copy className="mr-1 inline h-3 w-3" />
                          Copy
                        </button>
                        <button
                          type="button"
                          className="rounded border border-navy/10 px-2 py-1 text-xs hover:bg-surface"
                          onClick={() => void patchStatus(r.id, "READY")}
                        >
                          Ready
                        </button>
                        <button
                          type="button"
                          className="rounded border border-navy/10 px-2 py-1 text-xs hover:bg-surface"
                          onClick={() => void patchStatus(r.id, "SUBMITTED")}
                        >
                          Submitted
                        </button>
                        <button
                          type="button"
                          className="rounded border border-red-100 px-2 py-1 text-xs text-red-700 hover:bg-red-50"
                          onClick={() => void remove(r.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
    {distributionRelease && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/50 p-4">
        <div className="w-full max-w-md rounded-xl border border-navy/10 bg-white p-5 shadow-card">
          <h3 className="font-display text-xl text-navy">Where did you submit this?</h3>
          <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
            {distributionOptions.map((site) => (
              <label key={site} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={distributionSites.includes(site)}
                  onChange={(e) =>
                    setDistributionSites((prev) =>
                      e.target.checked ? [...prev, site] : prev.filter((x) => x !== site),
                    )
                  }
                />
                {site}
              </label>
            ))}
          </div>
          <input
            className="mt-3 w-full rounded border border-navy/15 px-3 py-2 text-sm"
            placeholder="Custom distribution site"
            value={customSite}
            onChange={(e) => setCustomSite(e.target.value)}
          />
          <div className="mt-4 flex gap-2">
            <button className="rounded bg-gold px-4 py-2 text-sm font-semibold text-navy" onClick={() => void saveDistribution()}>
              Save
            </button>
            <button className="rounded border border-navy/20 px-4 py-2 text-sm" onClick={() => setDistributionRelease(null)}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    )}
    </>
  );
}
