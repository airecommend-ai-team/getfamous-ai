"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ExternalLink, Pencil, Plus, Trash2, X } from "lucide-react";
import { INDUSTRIES, TONES } from "@/lib/form-options";

type Client = {
  id: string;
  name: string;
  industry: string;
  website: string | null;
  spokesperson: string | null;
  title: string | null;
  boilerplate: string | null;
  tone: string;
  notes: string | null;
  portalSlug: string;
  portalToken: string;
  _count?: { releases: number };
};

type ClientForm = {
  name: string;
  industry: string;
  website: string;
  spokesperson: string;
  title: string;
  boilerplate: string;
  tone: string;
  notes: string;
};

const emptyForm = (): ClientForm => ({
  name: "",
  industry: INDUSTRIES[0] as string,
  website: "",
  spokesperson: "",
  title: "",
  boilerplate: "",
  tone: "Professional",
  notes: "",
});

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Client | null>(null);
  const [form, setForm] = useState<ClientForm>(emptyForm());

  const load = useCallback(async () => {
    const res = await fetch("/api/clients");
    const data = await res.json();
    if (res.ok) setClients(data.clients ?? []);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function openNew() {
    setEditing(null);
    setForm(emptyForm());
    setOpen(true);
  }

  function openEdit(c: Client) {
    setEditing(c);
    setForm({
      name: c.name,
      industry: c.industry,
      website: c.website ?? "",
      spokesperson: c.spokesperson ?? "",
      title: c.title ?? "",
      boilerplate: c.boilerplate ?? "",
      tone: c.tone || "Professional",
      notes: c.notes ?? "",
    });
    setOpen(true);
  }

  async function saveClient() {
    if (!form.name.trim()) return;
    if (editing) {
      await fetch(`/api/clients/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          industry: form.industry,
          website: form.website || null,
          spokesperson: form.spokesperson || null,
          title: form.title || null,
          boilerplate: form.boilerplate || null,
          tone: form.tone,
          notes: form.notes || null,
        }),
      });
    } else {
      await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          industry: form.industry,
          website: form.website || undefined,
          spokesperson: form.spokesperson || undefined,
          title: form.title || undefined,
          boilerplate: form.boilerplate || undefined,
          tone: form.tone,
          notes: form.notes || undefined,
        }),
      });
    }
    setOpen(false);
    void load();
  }

  async function del(id: string) {
    if (!confirm("Delete this client?")) return;
    await fetch(`/api/clients/${id}`, { method: "DELETE" });
    void load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="lg:hidden">
          <h1 className="font-display text-2xl font-semibold text-navy">Clients</h1>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-navy shadow-soft hover:bg-gold/90"
        >
          <Plus className="h-4 w-4" />
          Add client
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {clients.map((c) => (
          <div
            key={c.id}
            className="flex flex-col rounded-xl border border-navy/10 bg-white p-5 shadow-soft transition hover:shadow-card"
          >
            <div className="mb-3 flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-semibold text-navy">{c.name}</h3>
                <span className="mt-1 inline-block rounded-full bg-surface px-2.5 py-0.5 text-xs font-medium text-muted ring-1 ring-navy/10">
                  {c.industry}
                </span>
              </div>
            </div>
            {c.website && (
              <a
                href={c.website.startsWith("http") ? c.website : `https://${c.website}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mb-2 inline-flex items-center gap-1 text-sm text-gold hover:underline"
              >
                {c.website}
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
            <p className="text-sm text-muted">
              Spokesperson: {c.spokesperson || "—"}
              {c.title ? `, ${c.title}` : ""}
            </p>
            <p className="mt-2 text-sm text-muted">
              Releases: <span className="font-semibold text-navy">{c._count?.releases ?? 0}</span>
            </p>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-navy/5 pt-4">
              <Link
                href={`/dashboard/generate?clientId=${c.id}`}
                className="rounded-lg bg-navy px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy/90"
              >
                Use in generator
              </Link>
              <button
                type="button"
                onClick={() => openEdit(c)}
                className="inline-flex items-center gap-1 rounded-lg border border-navy/15 px-3 py-1.5 text-xs font-medium text-navy hover:bg-surface"
              >
                <Pencil className="h-3 w-3" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => void del(c.id)}
                className="inline-flex items-center gap-1 rounded-lg border border-red-100 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-3 w-3" />
                Delete
              </button>
              <button
                type="button"
                onClick={async () => {
                  const origin = window.location.origin;
                  const link = `${origin}/portal/${c.portalSlug}?token=${c.portalToken}`;
                  await navigator.clipboard.writeText(link);
                  alert(`Share this link with your client:\n${link}`);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-gold/40 bg-gold/10 px-3 py-1.5 text-xs font-medium text-navy hover:bg-gold/20"
              >
                Copy portal link
              </button>
            </div>
          </div>
        ))}
      </div>

      {clients.length === 0 && (
        <div className="rounded-xl border border-dashed border-navy/20 bg-white py-16 text-center text-muted">
          <p>No clients yet. Add your first client to speed up generation.</p>
          <button
            type="button"
            onClick={openNew}
            className="mt-4 text-sm font-semibold text-gold hover:underline"
          >
            Add client
          </button>
        </div>
      )}

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-navy/40 backdrop-blur-sm" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border border-navy/10 bg-white p-6 shadow-card">
            <div className="mb-4 flex items-center justify-between">
              <Dialog.Title className="font-display text-xl font-semibold text-navy">
                {editing ? "Edit client" : "Add client"}
              </Dialog.Title>
              <Dialog.Close className="rounded-lg p-1 hover:bg-surface" aria-label="Close">
                <X className="h-5 w-5" />
              </Dialog.Close>
            </div>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Company name *</label>
                <input
                  className="w-full rounded-lg border border-navy/15 px-3 py-2 text-sm"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Industry</label>
                <select
                  className="w-full rounded-lg border border-navy/15 px-3 py-2 text-sm"
                  value={form.industry}
                  onChange={(e) => setForm((f) => ({ ...f, industry: e.target.value }))}
                >
                  {INDUSTRIES.map((i) => (
                    <option key={i} value={i}>
                      {i}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Website URL</label>
                <input
                  className="w-full rounded-lg border border-navy/15 px-3 py-2 text-sm"
                  value={form.website}
                  onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium">Spokesperson</label>
                  <input
                    className="w-full rounded-lg border border-navy/15 px-3 py-2 text-sm"
                    value={form.spokesperson}
                    onChange={(e) => setForm((f) => ({ ...f, spokesperson: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Title</label>
                  <input
                    className="w-full rounded-lg border border-navy/15 px-3 py-2 text-sm"
                    value={form.title}
                    onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Boilerplate bio</label>
                <textarea
                  rows={3}
                  className="w-full rounded-lg border border-navy/15 px-3 py-2 text-sm"
                  value={form.boilerplate}
                  onChange={(e) => setForm((f) => ({ ...f, boilerplate: e.target.value }))}
                />
              </div>
              <div>
                <p className="mb-2 text-sm font-medium">Brand tone</p>
                <div className="flex flex-wrap gap-2">
                  {TONES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, tone: t }))}
                      className={`rounded-full border px-3 py-1 text-xs font-medium ${
                        form.tone === t
                          ? "border-gold bg-gold/15 text-navy"
                          : "border-navy/15 text-muted"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Internal notes</label>
                <textarea
                  rows={2}
                  className="w-full rounded-lg border border-navy/15 px-3 py-2 text-sm"
                  value={form.notes}
                  onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                />
              </div>
              <button
                type="button"
                onClick={() => void saveClient()}
                className="w-full rounded-lg bg-gold py-3 text-sm font-semibold text-navy"
              >
                Save
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
