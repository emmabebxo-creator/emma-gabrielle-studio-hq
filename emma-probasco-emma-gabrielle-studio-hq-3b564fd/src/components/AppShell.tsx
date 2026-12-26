"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  ChefHat,
  CircleDollarSign,
  FlaskConical,
  Handshake,
  Heart,
  LayoutDashboard,
  Menu,
  Radio,
  Search,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { STUDIO_CONNECTIONS } from "@/lib/connections";
import { formatSyncTime } from "@/lib/dates";
import { ChatDrawer } from "./ChatDrawer";
import { useStudio } from "./StudioProvider";

const NAV = [
  {
    label: "Command",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/signals", label: "Studio Signals", icon: Radio },
      { href: "/strategy", label: "Strategy & Priorities", icon: Target },
    ],
  },
  {
    label: "Culinary & Growth",
    items: [
      { href: "/chef", label: "Private Chef Studio", icon: ChefHat },
      { href: "/sales", label: "Sales & Partnerships", icon: Handshake },
      { href: "/lab", label: "Culinary Lab", icon: FlaskConical },
    ],
  },
  {
    label: "Creative Studio",
    items: [{ href: "/creative", label: "Creative Studio", icon: Sparkles }],
  },
  {
    label: "Finance, Life & Brain",
    items: [
      { href: "/finance", label: "Finance HQ", icon: CircleDollarSign },
      { href: "/life", label: "Life", icon: Heart },
      { href: "/brain", label: "Business Brain", icon: BookOpen },
    ],
  },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { state, loading, error } = useStudio();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    if (!state || query.trim().length < 2) return [];
    const needle = query.toLowerCase();
    const hits: { href: string; label: string; kind: string }[] = [];
    state.tasks.forEach((task) => {
      if (task.title.toLowerCase().includes(needle)) {
        hits.push({ href: "/strategy", label: task.title, kind: "Task" });
      }
    });
    state.clients.forEach((client) => {
      if (
        client.name.toLowerCase().includes(needle) ||
        client.service.toLowerCase().includes(needle)
      ) {
        hits.push({ href: "/chef", label: client.name, kind: "Client" });
      }
    });
    state.content.forEach((item) => {
      if (item.title.toLowerCase().includes(needle)) {
        hits.push({ href: "/creative", label: item.title, kind: "Content" });
      }
    });
    state.signals.forEach((signal) => {
      if (signal.title.toLowerCase().includes(needle)) {
        hits.push({ href: "/signals", label: signal.title, kind: "Signal" });
      }
    });
    state.leaks.forEach((leak) => {
      if (leak.title.toLowerCase().includes(needle)) {
        hits.push({ href: "/dashboard", label: leak.title, kind: "Leak" });
      }
    });
    return hits.slice(0, 8);
  }, [query, state]);

  const sidebar = (
    <aside className="flex h-full w-[260px] flex-col border-r border-line bg-blush px-4 py-5">
      <div className="px-2">
        <p className="font-serif text-[28px] leading-none text-ink">Emma Gabrielle</p>
        <p className="mt-1 text-[12px] tracking-[0.14em] text-stone uppercase">Motherboard</p>
      </div>

      <div className="relative mt-5">
        <Search size={14} className="pointer-events-none absolute left-3 top-2.5 text-stone" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search"
          className="w-full rounded-full border border-gray bg-white py-2 pl-8 pr-3 text-sm outline-none focus:border-dusty"
        />
        {results.length > 0 ? (
          <div className="absolute z-20 mt-2 w-full rounded-2xl border border-line bg-white p-2 shadow-[0_12px_30px_rgba(0,0,0,0.08)]">
            {results.map((result) => (
              <button
                key={`${result.kind}-${result.label}`}
                type="button"
                className="flex w-full flex-col rounded-xl px-3 py-2 text-left hover:bg-white"
                onClick={() => {
                  setQuery("");
                  setOpen(false);
                  router.push(result.href);
                }}
              >
                <span className="text-sm text-ink">{result.label}</span>
                <span className="text-[11px] text-stone">{result.kind}</span>
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <nav className="studio-scroll mt-6 flex-1 space-y-5 overflow-y-auto pr-1">
        {NAV.map((group) => (
          <div key={group.label}>
            <p className="px-2 text-[11px] font-medium uppercase tracking-[0.16em] text-stone">
              {group.label}
            </p>
            <div className="mt-2 space-y-0.5">
              {group.items.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13.5px] transition ${
                      active ? "bg-dusty text-ink" : "text-stone hover:bg-white hover:text-ink"
                    }`}
                  >
                    <Icon size={15} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="mt-4 rounded-2xl border border-line bg-white px-3 py-3">
        <p className="text-[11px] uppercase tracking-[0.14em] text-stone">Studio Sync</p>
        <p className="mt-1 text-sm text-ink">All core connections live</p>
        <p className="mt-1 text-xs leading-5 text-stone">
          {STUDIO_CONNECTIONS.map((connection) => connection.name).join(" · ")}
        </p>
        <p className="mt-2 text-xs text-stone">
          {state ? `Last synced ${formatSyncTime(state.meta.lastSyncedAt)}` : "Connecting…"}
        </p>
      </div>

      <button
        type="button"
        className="mt-3 w-full rounded-full border border-line bg-white px-3 py-2 text-xs text-stone transition hover:text-ink"
        onClick={async () => {
          await fetch("/api/auth/logout", { method: "POST" });
          router.push("/unlock");
          router.refresh();
        }}
      >
        Lock studio
      </button>
    </aside>
  );

  return (
    <div className="flex min-h-screen bg-paper">
      <div className="hidden lg:block">{sidebar}</div>

      {open ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/25"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          />
          <div className="relative h-full w-[260px]">{sidebar}</div>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-line bg-paper px-4 py-3 lg:hidden">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded-full border border-line bg-white p-2"
            aria-label="Open menu"
          >
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
          <div className="text-center">
            <p className="font-serif text-xl leading-none">Emma Gabrielle</p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-stone">Motherboard</p>
          </div>
          <span className="w-8" />
        </header>

        <main className="studio-scroll flex-1 overflow-y-auto px-4 py-5 pb-28 sm:px-8 sm:py-7 lg:pr-56">
          {state ? (
            <div className="mb-5 rounded-2xl border border-line bg-blush px-4 py-3 text-sm text-stone">
              {state.meta.quote}
            </div>
          ) : null}
          {loading ? <p className="text-sm text-stone">Opening the studio…</p> : null}
          {error ? <p className="text-sm text-rose">{error}</p> : null}
          {!loading && !error ? children : null}
        </main>
      </div>

      <ChatDrawer />
    </div>
  );
}
