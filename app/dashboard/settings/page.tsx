"use client";

import { UserProfile } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import { TONES, WORD_COUNTS } from "@/lib/form-options";

const LS_BOILER = "getfamous_default_boilerplate";
const LS_MEDIA = "getfamous_default_media";
const LS_WORDS = "getfamous_default_wordcount";
const LS_TONE = "getfamous_default_tone";

export default function SettingsPage() {
  const [boilerplate, setBoilerplate] = useState("");
  const [media, setMedia] = useState("");
  const [wordCount, setWordCount] = useState<number>(700);
  const [tone, setTone] = useState("Professional");
  const [saved, setSaved] = useState(false);
  const [agencyName, setAgencyName] = useState("");
  const [agencyLogo, setAgencyLogo] = useState("");
  const [agencyPrimaryColor, setAgencyPrimaryColor] = useState("#b38728");
  const [agencyWebsite, setAgencyWebsite] = useState("");
  const [reportFooterText, setReportFooterText] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    setBoilerplate(localStorage.getItem(LS_BOILER) ?? "");
    setMedia(localStorage.getItem(LS_MEDIA) ?? "");
    const w = localStorage.getItem(LS_WORDS);
    if (w) setWordCount(Number(w) || 700);
    setTone(localStorage.getItem(LS_TONE) ?? "Professional");
    void (async () => {
      const res = await fetch("/api/settings");
      const data = await res.json();
      if (!res.ok) return;
      const s = data.settings;
      setAgencyName(s.agencyName || "");
      setAgencyLogo(s.agencyLogo || "");
      setAgencyPrimaryColor(s.agencyPrimaryColor || "#b38728");
      setAgencyWebsite(s.agencyWebsite || "");
      setReportFooterText(s.reportFooterText || "");
    })();
  }, []);

  async function save() {
    localStorage.setItem(LS_BOILER, boilerplate);
    localStorage.setItem(LS_MEDIA, media);
    localStorage.setItem(LS_WORDS, String(wordCount));
    localStorage.setItem(LS_TONE, tone);
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        agencyName,
        agencyLogo,
        agencyPrimaryColor,
        agencyWebsite,
        reportFooterText,
      }),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-10 pb-12">
      <div className="lg:hidden">
        <h1 className="font-display text-2xl font-semibold text-navy">Settings</h1>
      </div>

      <section className="rounded-xl border border-navy/10 bg-white p-6 shadow-card">
        <h2 className="font-display text-lg font-semibold text-navy">Profile</h2>
        <p className="mt-1 text-sm text-muted">Manage your account and security preferences.</p>
        <div className="mt-6 flex justify-center">
          <UserProfile
            routing="hash"
            appearance={{
              elements: {
                rootBox: "w-full max-w-full",
                card: "shadow-none border-0",
              },
            }}
          />
        </div>
      </section>

      <section className="rounded-xl border border-navy/10 bg-white p-6 shadow-card">
        <h2 className="font-display text-lg font-semibold text-navy">Defaults</h2>
        <p className="mt-1 text-sm text-muted">
          Applied when generating new releases (stored in this browser).
        </p>
        <div className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-navy">Default boilerplate</label>
            <textarea
              rows={4}
              className="w-full rounded-lg border border-navy/15 px-3 py-2 text-sm"
              value={boilerplate}
              onChange={(e) => setBoilerplate(e.target.value)}
              placeholder="About your company for press releases…"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-navy">Default media contact block</label>
            <textarea
              rows={4}
              className="w-full rounded-lg border border-navy/15 px-3 py-2 text-sm"
              value={media}
              onChange={(e) => setMedia(e.target.value)}
              placeholder="Media contact name, email, phone…"
            />
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-navy">Default word count</p>
            <div className="flex flex-wrap gap-2">
              {WORD_COUNTS.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setWordCount(w)}
                  className={`rounded-full border px-4 py-1.5 text-sm font-medium ${
                    wordCount === w ? "border-gold bg-gold/15 text-navy" : "border-navy/15 text-muted"
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-navy">Default tone</p>
            <div className="flex flex-wrap gap-2">
              {TONES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTone(t)}
                  className={`rounded-full border px-4 py-1.5 text-sm font-medium ${
                    tone === t ? "border-gold bg-gold/15 text-navy" : "border-navy/15 text-muted"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={save}
          className="mt-6 rounded-lg bg-gold px-6 py-2.5 text-sm font-semibold text-navy hover:bg-gold/90"
        >
          Save settings
        </button>
        {saved && <p className="mt-2 text-sm text-emerald-700">Saved.</p>}
      </section>

      <section className="rounded-xl border border-navy/10 bg-white p-6 shadow-card">
        <h2 className="font-display text-lg font-semibold text-navy">White label report settings</h2>
        <p className="mt-1 text-sm text-muted">Applied to generated SEO/GEO PDF reports.</p>
        <div className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-navy">Agency name</label>
            <input
              className="w-full rounded-lg border border-navy/15 px-3 py-2 text-sm"
              value={agencyName}
              onChange={(e) => setAgencyName(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-navy">Agency logo URL</label>
            <input
              className="w-full rounded-lg border border-navy/15 px-3 py-2 text-sm"
              value={agencyLogo}
              onChange={(e) => setAgencyLogo(e.target.value)}
              placeholder="https://..."
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-navy">Agency primary color</label>
              <input
                type="color"
                className="h-10 w-full rounded-lg border border-navy/15 bg-white px-2 py-1"
                value={agencyPrimaryColor}
                onChange={(e) => setAgencyPrimaryColor(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-navy">Agency website</label>
              <input
                className="w-full rounded-lg border border-navy/15 px-3 py-2 text-sm"
                value={agencyWebsite}
                onChange={(e) => setAgencyWebsite(e.target.value)}
                placeholder="https://youragency.com"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-navy">Report footer text</label>
            <input
              className="w-full rounded-lg border border-navy/15 px-3 py-2 text-sm"
              value={reportFooterText}
              onChange={(e) => setReportFooterText(e.target.value)}
            />
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-navy/10 bg-navy p-6 text-white shadow-card">
        <h2 className="font-display text-lg font-semibold text-white">PRwire submission guide</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-white/85">
          <li>Generate your release in the Generate tab.</li>
          <li>Click Copy on your finished draft.</li>
          <li>Log into PRwire.com.</li>
          <li>New Press Release → paste your content.</li>
          <li>Add hyperlinks (up to 6) in their link fields.</li>
          <li>Upload a featured image plus any embedded images.</li>
          <li>Add your embedded quote in their quote field.</li>
          <li>Submit — RSS syndication is automatic.</li>
        </ol>
      </section>
    </div>
  );
}
