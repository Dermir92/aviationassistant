"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpenText, LayoutDashboard, MessageSquareQuote, Upload } from "lucide-react";

import { cn } from "@/lib/cn";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/documents", label: "Library", icon: BookOpenText },
  { href: "/upload", label: "Upload", icon: Upload },
  { href: "/assistant", label: "Ask assistant", icon: MessageSquareQuote },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-surface text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_left,rgba(93,214,192,0.14),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(255,204,122,0.11),transparent_24%),linear-gradient(180deg,#0b1220_0%,#0c1425_56%,#0a1020_100%)]" />
      <div className="relative mx-auto grid min-h-screen max-w-[1600px] lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="border-b border-white/10 bg-white/[0.03] px-5 py-6 backdrop-blur lg:border-b-0 lg:border-r">
          <div className="mb-10">
            <p className="font-mono text-xs uppercase tracking-[0.32em] text-accent">
              Aviation Assistant
            </p>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-white">
              Retrieval-first SOP workspace
            </h1>
            <p className="mt-3 max-w-xs text-sm leading-6 text-mist/70">
              Answer only from approved documents, show exact evidence, and refuse when
              support is weak.
            </p>
          </div>

          <nav className="space-y-2">
            {navItems.map(({ href, label, icon: Icon }) => {
              const active =
                href === "/" ? pathname === href : pathname.startsWith(href);

              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition",
                    active
                      ? "bg-white/10 text-white shadow-panel"
                      : "text-mist/72 hover:bg-white/5 hover:text-white",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="px-4 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
