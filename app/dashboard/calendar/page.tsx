"use client";

import { addDays, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, startOfMonth, startOfWeek } from "date-fns";
import { useEffect, useMemo, useState } from "react";

type Client = { id: string; name: string };
type Release = {
  id: string;
  headline: string;
  status: string;
  clientId?: string | null;
  client: { name: string } | null;
  scheduledDate: string | null;
};

const clientColors = ["bg-sky-100", "bg-rose-100", "bg-emerald-100", "bg-purple-100", "bg-amber-100", "bg-cyan-100"];

export default function CalendarPage() {
  const [month, setMonth] = useState(new Date());
  const [releases, setReleases] = useState<Release[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [form, setForm] = useState({ clientId: "", type: "Product Launch", autoGenerate: "later", headline: "" });

  async function load() {
    const [relRes, clientRes] = await Promise.all([fetch("/api/releases"), fetch("/api/clients")]);
    const relData = await relRes.json();
    const clientData = await clientRes.json();
    if (relRes.ok) setReleases(relData.releases ?? []);
    if (clientRes.ok) setClients(clientData.clients ?? []);
  }

  useEffect(() => {
    void load();
  }, []);

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(month), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(month), { weekStartsOn: 0 });
    const result: Date[] = [];
    let current = start;
    while (current <= end) {
      result.push(current);
      current = addDays(current, 1);
    }
    return result;
  }, [month]);

  const byDay = useMemo(() => {
    const map = new Map<string, Release[]>();
    releases.forEach((r) => {
      if (!r.scheduledDate) return;
      const key = format(new Date(r.scheduledDate), "yyyy-MM-dd");
      const list = map.get(key) ?? [];
      list.push(r);
      map.set(key, list);
    });
    return map;
  }, [releases]);

  async function moveRelease(releaseId: string, date: Date) {
    await fetch(`/api/releases/${releaseId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scheduledDate: date.toISOString() }),
    });
    void load();
  }

  async function scheduleRelease() {
    if (!selectedDate) return;
    await fetch("/api/releases", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientId: form.clientId || null,
        headline: form.headline || "Scheduled release",
        type: form.type,
        content:
          form.autoGenerate === "now"
            ? "Auto-generated placeholder draft. Open Generate to produce full copy."
            : "Scheduled for later generation.",
        status: "DRAFT",
        scheduledDate: selectedDate.toISOString(),
      }),
    });
    setSelectedDate(null);
    setForm({ clientId: "", type: "Product Launch", autoGenerate: "later", headline: "" });
    void load();
  }

  const weekStart = startOfWeek(new Date());
  const weekEnd = endOfWeek(new Date());
  const thisWeek = releases.filter((r) => {
    if (!r.scheduledDate) return false;
    const d = new Date(r.scheduledDate);
    return d >= weekStart && d <= weekEnd;
  });
  const due = thisWeek.length;
  const submitted = thisWeek.filter((r) => r.status.toUpperCase() === "SUBMITTED").length;
  const clientsCovered = new Set(thisWeek.map((r) => r.client?.name).filter(Boolean)).size;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl text-navy">PR Content Calendar</h1>
          <p className="text-muted">Drag and drop releases across days</p>
        </div>
        <div className="flex gap-2">
          <button className="rounded border border-navy/15 px-3 py-1.5 text-sm" onClick={() => setMonth(addDays(month, -30))}>
            Prev
          </button>
          <button className="rounded border border-navy/15 px-3 py-1.5 text-sm" onClick={() => setMonth(addDays(month, 30))}>
            Next
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="rounded-xl border border-navy/10 bg-white p-3 shadow-card">
          <div className="mb-2 grid grid-cols-7 gap-2 text-center text-xs font-semibold text-muted">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-2">
            {days.map((day) => {
              const key = format(day, "yyyy-MM-dd");
              const dayReleases = byDay.get(key) ?? [];
              return (
                <button
                  type="button"
                  key={key}
                  className={`min-h-32 rounded-lg border p-2 text-left ${
                    isSameMonth(day, month) ? "border-navy/10 bg-white" : "border-navy/5 bg-surface/40"
                  }`}
                  onClick={() => setSelectedDate(day)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    const releaseId = e.dataTransfer.getData("text/release-id");
                    if (releaseId) void moveRelease(releaseId, day);
                  }}
                >
                  <p className={`text-xs ${isSameDay(day, new Date()) ? "font-bold text-gold" : "text-muted"}`}>
                    {format(day, "d")}
                  </p>
                  <div className="mt-1 space-y-1">
                    {dayReleases.map((r, i) => (
                      <div
                        draggable
                        onDragStart={(e) => e.dataTransfer.setData("text/release-id", r.id)}
                        key={r.id}
                        className={`cursor-move rounded px-2 py-1 text-xs text-navy ${clientColors[i % clientColors.length]}`}
                      >
                        <p className="truncate">{r.headline}</p>
                        <p className="text-[10px] uppercase text-muted">{r.status}</p>
                      </div>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <aside className="space-y-3 rounded-xl border border-navy/10 bg-white p-4 shadow-card">
          <h2 className="font-display text-lg text-navy">This Week</h2>
          <p className="text-sm text-muted">Releases due: {due}</p>
          <p className="text-sm text-muted">Releases submitted: {submitted}</p>
          <p className="text-sm text-muted">Clients covered: {clientsCovered}</p>
        </aside>
      </div>

      {selectedDate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-card">
            <h3 className="font-display text-xl text-navy">Schedule Release</h3>
            <p className="text-sm text-muted">{format(selectedDate, "PPP")}</p>
            <div className="mt-4 space-y-3">
              <input
                className="w-full rounded border border-navy/15 px-3 py-2 text-sm"
                placeholder="Headline"
                value={form.headline}
                onChange={(e) => setForm((f) => ({ ...f, headline: e.target.value }))}
              />
              <select
                className="w-full rounded border border-navy/15 px-3 py-2 text-sm"
                value={form.clientId}
                onChange={(e) => setForm((f) => ({ ...f, clientId: e.target.value }))}
              >
                <option value="">Select client</option>
                {clients.map((c) => (
                  <option value={c.id} key={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select
                className="w-full rounded border border-navy/15 px-3 py-2 text-sm"
                value={form.type}
                onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
              >
                <option>Product Launch</option>
                <option>Funding</option>
                <option>Partnership</option>
                <option>Leadership</option>
              </select>
              <select
                className="w-full rounded border border-navy/15 px-3 py-2 text-sm"
                value={form.autoGenerate}
                onChange={(e) => setForm((f) => ({ ...f, autoGenerate: e.target.value }))}
              >
                <option value="later">Generate later</option>
                <option value="now">Auto-generate now</option>
              </select>
              <div className="flex gap-2">
                <button className="rounded bg-gold px-4 py-2 text-sm font-semibold text-navy" onClick={() => void scheduleRelease()}>
                  Schedule Release
                </button>
                <button className="rounded border border-navy/20 px-4 py-2 text-sm" onClick={() => setSelectedDate(null)}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
