"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  CalendarDays,
  FileText,
  LayoutDashboard,
  ListChecks,
  Menu,
  Search,
  Settings,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { UserButton, useUser, SignOutButton } from "@clerk/nextjs";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/generate", label: "Generate", icon: Sparkles },
  { href: "/dashboard/analyze", label: "Analyze", icon: Search },
  { href: "/dashboard/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/dashboard/reports", label: "Reports", icon: FileText },
  { href: "/dashboard/queue", label: "Queue", icon: ListChecks },
  { href: "/dashboard/clients", label: "Clients", icon: Users },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

function titleForPath(path: string): string {
  if (path.startsWith("/dashboard/generate")) return "Generate";
  if (path.startsWith("/dashboard/analyze")) return "Analyze";
  if (path.startsWith("/dashboard/calendar")) return "Calendar";
  if (path.startsWith("/dashboard/reports")) return "Reports";
  if (path.startsWith("/dashboard/queue")) return "Queue";
  if (path.startsWith("/dashboard/clients")) return "Clients";
  if (path.startsWith("/dashboard/settings")) return "Settings";
  return "Dashboard";
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-1 flex-col gap-1 p-3">
      {nav.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              active
                ? "border-l-4 border-gold bg-navy/5 text-navy"
                : "border-l-4 border-transparent text-muted hover:bg-white/80 hover:text-navy"
            }`}
          >
            <Icon className="h-5 w-5 shrink-0" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user } = useUser();
  const [open, setOpen] = useState(false);
  const title = titleForPath(pathname);

  return (
    <div className="min-h-screen bg-surface">
      {/* Mobile header */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-navy/10 bg-white px-4 py-3 lg:hidden">
        <button
          type="button"
          className="rounded-lg p-2 text-navy hover:bg-surface"
          aria-label="Open menu"
          onClick={() => setOpen(true)}
        >
          <Menu className="h-6 w-6" />
        </button>
        <span className="font-display text-lg font-semibold text-navy">GetFamous.ai</span>
        <UserButton afterSignOutUrl="/" appearance={{ elements: { avatarBox: "h-9 w-9" } }} />
      </header>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-navy/40"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          />
          <div className="absolute left-0 top-0 flex h-full w-72 flex-col bg-white shadow-card">
            <div className="flex items-center justify-between border-b border-navy/10 p-4">
              <span className="font-display text-lg font-semibold text-navy">GetFamous.ai</span>
              <button
                type="button"
                className="rounded-lg p-2 hover:bg-surface"
                onClick={() => setOpen(false)}
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <NavLinks onNavigate={() => setOpen(false)} />
            <div className="mt-auto border-t border-navy/10 p-4">
              <SignOutButton>
                <button
                  type="button"
                  className="w-full rounded-lg border border-navy/15 py-2 text-sm font-medium text-navy hover:bg-surface"
                >
                  Sign out
                </button>
              </SignOutButton>
            </div>
          </div>
        </div>
      )}

      <div className="flex">
        {/* Desktop sidebar */}
        <aside className="fixed hidden h-screen w-64 flex-col border-r border-navy/10 bg-white lg:flex">
          <div className="border-b border-navy/10 bg-navy px-4 py-5">
            <Link href="/dashboard" className="font-display text-xl font-semibold text-white">
              GetFamous<span className="text-gold">.ai</span>
            </Link>
          </div>
          <NavLinks />
          <div className="mt-auto border-t border-navy/10 p-4">
            <div className="mb-3 flex items-center gap-3">
              <UserButton afterSignOutUrl="/" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-navy">
                  {user?.firstName || user?.username || "Account"}
                </p>
                <p className="truncate text-xs text-muted">{user?.primaryEmailAddress?.emailAddress}</p>
              </div>
            </div>
            <SignOutButton>
              <button
                type="button"
                className="w-full rounded-lg border border-navy/15 py-2 text-sm font-medium text-navy hover:bg-surface"
              >
                Sign out
              </button>
            </SignOutButton>
          </div>
        </aside>

        <div className="flex min-h-screen flex-1 flex-col lg:pl-64">
          <header className="sticky top-0 z-30 hidden border-b border-navy/10 bg-white/95 px-8 py-4 backdrop-blur lg:flex lg:items-center lg:justify-between">
            <h1 className="font-display text-2xl font-semibold text-navy">{title}</h1>
            <Link
              href="/dashboard/generate"
              className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-navy shadow-soft transition hover:bg-gold/90"
            >
              <Sparkles className="h-4 w-4" />
              Generate New Release
            </Link>
          </header>

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
