import Link from "next/link";
import { ChevronDown, Rocket, Send, Sparkles, Star, Target } from "lucide-react";

const faqs = [
  {
    q: "What is GEO and why does it matter?",
    a: "Generative Engine Optimization helps your brand appear in AI-generated answers from ChatGPT, Perplexity, and Google AI Overviews — not just traditional blue links.",
  },
  {
    q: "How often are press releases generated?",
    a: "Depending on your plan, you can generate fresh releases on a schedule that matches your growth goals — from starter bundles to unlimited agency workflows.",
  },
  {
    q: "Do you submit to news sites for me?",
    a: "GetFamous.ai produces publication-ready copy and guides you through PRwire submission. Distribution partners vary by plan tier.",
  },
  {
    q: "Can I use this for multiple brands or clients?",
    a: "Yes. Growth and Agency plans include multi-client workspaces with saved profiles and queue management.",
  },
  {
    q: "Is my data secure?",
    a: "Authentication is powered by Clerk. Your drafts and client data are stored in your private database per deployment.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-navy">
      <header className="sticky top-0 z-30 border-b border-navy/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 rounded-lg bg-navy px-3 py-2">
            <span className="font-display text-lg font-semibold text-white">
              GetFamous<span className="text-gold">.ai</span>
            </span>
          </Link>
          <nav className="flex items-center gap-3">
            <Link
              href="/sign-in"
              className="rounded-lg px-4 py-2 text-sm font-medium text-navy hover:bg-surface"
            >
              Sign In
            </Link>
            <Link
              href="/sign-up"
              className="rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-navy shadow-soft hover:bg-gold/90"
            >
              Get Started
            </Link>
          </nav>
        </div>
      </header>

      <section className="border-b border-navy/5 bg-gradient-to-b from-surface to-white px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="inline-flex items-center rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-navy">
              PR Automation for the AI Era
            </span>
            <h1 className="mt-6 font-display text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
              Get Famous. <span className="text-gold">Get Found.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted">
              AI-powered press releases that get your brand on Google, Apple News, and AI search results —
              daily.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/sign-up"
                className="inline-flex items-center gap-2 rounded-lg bg-gold px-6 py-3 text-sm font-semibold text-navy shadow-card hover:bg-gold/90"
              >
                Start Getting Famous →
              </Link>
              <a
                href="#how"
                className="inline-flex items-center rounded-lg border-2 border-navy/15 px-6 py-3 text-sm font-semibold text-navy hover:border-gold hover:bg-white"
              >
                See How It Works
              </a>
            </div>
          </div>
          <div className="relative">
            <div className="rounded-2xl border border-navy/10 bg-white p-4 shadow-card sm:p-6">
              <div className="mb-4 flex items-center justify-between border-b border-navy/10 pb-3">
                <span className="text-sm font-semibold text-navy">Dashboard</span>
                <span className="rounded-full bg-gold/20 px-2 py-0.5 text-xs font-medium text-navy">Live</span>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[12, 48, 5, 3].map((n, i) => (
                  <div key={i} className="rounded-xl border border-navy/10 bg-surface p-3 text-center">
                    <p className="font-display text-2xl font-bold text-gold">{n}</p>
                    <p className="text-xs text-muted">{["Month", "Total", "Clients", "Queue"][i]}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 space-y-2 rounded-xl bg-navy/5 p-3">
                <div className="h-2 w-3/4 rounded bg-navy/10" />
                <div className="h-2 w-full rounded bg-navy/10" />
                <div className="h-2 w-5/6 rounded bg-navy/10" />
              </div>
              <div className="mt-4 flex gap-2">
                <div className="h-16 flex-1 rounded-lg bg-gold/20" />
                <div className="h-16 flex-1 rounded-lg border border-navy/10 bg-white" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-navy/5 bg-white py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-center gap-3 px-4 text-center sm:flex-row sm:gap-8">
          <p className="text-sm font-medium text-muted">Trusted by 500+ business owners</p>
          <div className="flex items-center gap-1 text-gold">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="h-5 w-5 fill-gold text-gold" />
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center font-display text-3xl font-bold text-navy sm:text-4xl">
            Built for visibility in the AI era
          </h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: Sparkles,
                title: "Daily PR Generation",
                body: "Fresh press releases written by AI, optimized for how people and AI search engines find brands.",
              },
              {
                icon: Target,
                title: "SEO + GEO Optimized",
                body: "Every release is structured to rank on Google AND get cited by ChatGPT, Perplexity, and AI Overviews.",
              },
              {
                icon: Send,
                title: "Done-For-You Submission",
                body: "We handle distribution guidance and PRwire-ready formatting. You focus on your business.",
              },
            ].map((f) => (
              <div
                key={f.title}
                className="rounded-2xl border border-navy/10 bg-white p-8 shadow-soft transition hover:shadow-card"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gold/15 text-navy">
                  <f.icon className="h-6 w-6" />
                </div>
                <h3 className="font-display text-xl font-semibold text-navy">{f.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="border-y border-navy/5 bg-surface py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center font-display text-3xl font-bold text-navy">How it works</h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              { n: "1", title: "Tell us about your business", body: "Add clients, tone, and positioning once." },
              { n: "2", title: "We generate your press release daily", body: "Claude crafts GEO-aware, SEO-rich copy on demand." },
              { n: "3", title: "Your brand gets published across 200+ news sites", body: "Submit through PRwire with guided steps." },
            ].map((s) => (
              <div key={s.n} className="relative rounded-2xl border border-navy/10 bg-white p-8 shadow-soft">
                <span className="font-display text-5xl font-bold text-gold/40">{s.n}</span>
                <h3 className="mt-2 font-display text-xl font-semibold text-navy">{s.title}</h3>
                <p className="mt-2 text-sm text-muted">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center font-display text-3xl font-bold text-navy">Pricing</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-muted">
            Choose the cadence that matches how aggressively you want to own your category narrative.
          </p>
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {[
              {
                name: "Starter",
                price: "$497",
                sub: "/mo",
                features: ["5 releases/month", "1 client", "SEO optimized", "Basic distribution"],
                featured: false,
              },
              {
                name: "Growth",
                price: "$997",
                sub: "/mo",
                features: ["15 releases/month", "5 clients", "GEO optimized", "Premium distribution"],
                featured: true,
              },
              {
                name: "Agency",
                price: "$1,997",
                sub: "/mo",
                features: [
                  "Unlimited releases",
                  "Unlimited clients",
                  "White label reports",
                  "Priority support",
                ],
                featured: false,
              },
            ].map((p) => (
              <div
                key={p.name}
                className={`relative flex flex-col rounded-2xl border p-8 shadow-soft ${
                  p.featured ? "border-gold bg-navy text-white ring-2 ring-gold" : "border-navy/10 bg-white"
                }`}
              >
                {p.featured && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gold px-3 py-0.5 text-xs font-bold text-navy">
                    FEATURED
                  </span>
                )}
                <h3 className={`font-display text-2xl font-semibold ${p.featured ? "text-white" : "text-navy"}`}>
                  {p.name}
                </h3>
                <p className="mt-4">
                  <span className="font-display text-4xl font-bold text-gold">{p.price}</span>
                  <span className={p.featured ? "text-white/70" : "text-muted"}>{p.sub}</span>
                </p>
                <ul className="mt-6 flex-1 space-y-3 text-sm">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Rocket className={`mt-0.5 h-4 w-4 shrink-0 ${p.featured ? "text-gold" : "text-gold"}`} />
                      <span className={p.featured ? "text-white/90" : "text-muted"}>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/sign-up"
                  className={`mt-8 block w-full rounded-lg py-3 text-center text-sm font-semibold ${
                    p.featured ? "bg-gold text-navy hover:bg-gold/90" : "bg-gold text-navy hover:bg-gold/90"
                  }`}
                >
                  Get Started
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-surface py-16 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-center font-display text-3xl font-bold text-navy">FAQ</h2>
          <div className="mt-10 space-y-4">
            {faqs.map((item) => (
              <details
                key={item.q}
                className="group rounded-xl border border-navy/10 bg-white p-5 shadow-soft open:shadow-card"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between font-medium text-navy">
                  {item.q}
                  <ChevronDown className="h-5 w-5 shrink-0 text-gold transition group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-navy/10 bg-navy py-12 text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-8 px-4 sm:flex-row sm:px-6">
          <div className="text-center sm:text-left">
            <p className="font-display text-xl font-semibold">
              GetFamous<span className="text-gold">.ai</span>
            </p>
            <p className="mt-2 max-w-xs text-sm text-white/70">
              PR automation for founders who want authority, citations, and compounding visibility.
            </p>
          </div>
          <div className="flex gap-6 text-sm text-white/80">
            <Link href="/sign-in" className="hover:text-gold">
              Sign In
            </Link>
            <Link href="/sign-up" className="hover:text-gold">
              Get Started
            </Link>
            <a href="#pricing" className="hover:text-gold">
              Pricing
            </a>
          </div>
        </div>
        <div className="mx-auto mt-8 max-w-6xl border-t border-white/10 px-4 pt-8 text-center text-xs text-white/50 sm:px-6">
          © {new Date().getFullYear()} GetFamous.ai. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
