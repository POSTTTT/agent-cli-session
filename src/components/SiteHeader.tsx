"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { formatDuration } from "@/lib/format";
import type { LastActivity } from "@/lib/lastactivity";
import {
  CloseIcon,
  MenuIcon,
  SearchIcon,
  SidebarCollapseIcon,
  TerminalMarkIcon,
} from "./Icons";
import { ThemeToggle } from "./ThemeToggle";

type Tool =
  | "claude"
  | "codex"
  | "gemini"
  | "opencode"
  | "cursor"
  | "grok"
  | "muse"
  | "antigravity"
  | "openbot";

type Section = "sessions" | "projects" | "search" | "stats";

const RAIL_STORAGE_KEY = "cli-sessions-rail-collapsed";

const TOOLS: {
  key: Tool;
  href: string;
  label: string;
  logo: string;
  rounded?: boolean;
}[] = [
  { key: "claude", href: "/", label: "Claude", logo: "/claudecode-logo.png" },
  { key: "codex", href: "/codex", label: "Codex", logo: "/codex-logo.png" },
  { key: "gemini", href: "/gemini", label: "Gemini", logo: "/gemini-logo.png" },
  {
    key: "opencode",
    href: "/opencode",
    label: "Opencode",
    logo: "/opencode-logo.png",
  },
  {
    key: "cursor",
    href: "/cursor",
    label: "Cursor",
    logo: "/cursor-logo.png",
    rounded: true,
  },
  {
    key: "grok",
    href: "/grok",
    label: "Grok",
    logo: "/grok-logo.jpg",
    rounded: true,
  },
  {
    key: "muse",
    href: "/muse",
    label: "Muse",
    logo: "/meta-logo.jpg",
    rounded: true,
  },
  {
    key: "antigravity",
    href: "/antigravity",
    label: "Antigravity",
    logo: "/antigravity-logo.png",
  },
  {
    key: "openbot",
    href: "/openbot",
    label: "OpenBot",
    logo: "/openbot-logo.png",
    rounded: true,
  },
];

export function AppShell({
  activity,
  children,
}: {
  activity: LastActivity;
  children: React.ReactNode;
}) {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const activeTool =
    TOOLS.slice(1).find(
      (t) => pathname === t.href || pathname.startsWith(`${t.href}/`),
    ) ?? TOOLS[0];
  const tool: Tool = activeTool.key;

  const section: Section = pathname.includes("/search")
    ? "search"
    : pathname.includes("/stats")
      ? "stats"
      : pathname.includes("/sessions")
        ? "sessions"
        : "projects";

  const base = tool === "claude" ? "" : `/${tool}`;
  const sub: { key: Section; label: string; href: string }[] = [
    { key: "projects", label: "Projects", href: `${base}/` || "/" },
    { key: "sessions", label: "Sessions", href: `${base}/sessions` },
    { key: "search", label: "Search", href: `${base}/search` },
    { key: "stats", label: "Stats", href: `${base}/stats` },
  ];

  useEffect(() => {
    try {
      if (window.localStorage.getItem(RAIL_STORAGE_KEY) === "1") {
        setCollapsed(true);
      }
    } catch {
      // Ignore storage failures.
    }
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && drawerOpen) {
        setDrawerOpen(false);
        return;
      }
      if (
        e.key === "/" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement) &&
        !(e.target instanceof HTMLSelectElement)
      ) {
        e.preventDefault();
        router.push(`${base}/search`);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen, base, router]);

  const toggleRail = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(RAIL_STORAGE_KEY, next ? "1" : "0");
      } catch {
        // Ignore storage failures.
      }
      return next;
    });
  };

  const renderToolList = (isCollapsed: boolean) => (
    <nav aria-label="CLI agents" className="flex-1 space-y-1 overflow-y-auto px-2 py-3">
      {!isCollapsed && (
        <div className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-dim">
          Agents
        </div>
      )}
      {TOOLS.map((t) => {
        const isActive = t.key === tool;
        const targetHref =
          section === "projects"
            ? t.href
            : `${t.key === "claude" ? "" : `/${t.key}`}/${section}`;
        return (
          <Link
            key={t.key}
            href={targetHref}
            title={isCollapsed ? t.label : undefined}
            aria-current={isActive ? "page" : undefined}
            className={`group flex min-h-[44px] items-center rounded-sm px-2.5 text-sm font-medium transition-colors lg:min-h-[38px] ${
              isCollapsed ? "justify-center" : "gap-2.5"
            } ${
              isActive
                ? "bg-accent-solid text-accent-ink shadow-sm"
                : "text-muted hover:bg-subtle hover:text-ink"
            }`}
          >
            <BrandMark src={t.logo} alt={t.label} rounded={t.rounded} />
            {!isCollapsed && (
              <>
                <span className="min-w-0 flex-1 truncate">{t.label}</span>
                <LastActive ms={activity[t.key]} active={isActive} />
              </>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-dvh bg-canvas text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-accent-solid focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-accent-ink"
      >
        Skip to content
      </a>

      {/* Desktop collapsible sidebar */}
      <aside
        className={`hidden shrink-0 flex-col border-r border-line bg-rail transition-[width] duration-200 lg:sticky lg:top-0 lg:flex lg:h-dvh ${
          collapsed ? "w-[64px]" : "w-[248px]"
        }`}
      >
        <div
          className={`flex h-14 items-center border-b border-line px-3 ${
            collapsed ? "justify-center" : "justify-between"
          }`}
        >
          {!collapsed && (
            <Link href="/" className="flex min-w-0 items-center gap-2 font-semibold text-ink">
              <span className="flex h-7 w-7 items-center justify-center rounded-sm bg-accent-soft text-accent">
                <TerminalMarkIcon size={16} />
              </span>
              <span className="truncate text-sm tracking-tight">CLI Sessions</span>
            </Link>
          )}
          <button
            type="button"
            onClick={toggleRail}
            aria-label={collapsed ? "Expand agent sidebar" : "Collapse agent sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-transparent text-muted transition-colors hover:border-line-strong hover:bg-subtle hover:text-ink"
          >
            <SidebarCollapseIcon size={16} />
          </button>
        </div>
        {renderToolList(collapsed)}
      </aside>

      {/* Mobile slide-over drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Agent navigation"
        >
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0"
            style={{ background: "var(--backdrop)" }}
          />
          <div className="relative z-10 flex h-full w-[280px] max-w-[85vw] flex-col border-r border-line bg-rail shadow-elev">
            <div className="flex h-14 items-center justify-between border-b border-line px-3">
              <Link
                href="/"
                className="flex items-center gap-2 font-semibold text-ink"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-sm bg-accent-soft text-accent">
                  <TerminalMarkIcon size={16} />
                </span>
                <span className="text-sm tracking-tight">CLI Sessions</span>
              </Link>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-sm text-muted hover:bg-subtle hover:text-ink"
              >
                <CloseIcon size={18} />
              </button>
            </div>
            {renderToolList(false)}
          </div>
        </div>
      )}

      {/* Workspace column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-line bg-surface">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open agents menu"
                aria-expanded={drawerOpen}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-line-strong bg-subtle px-2.5 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent lg:hidden"
              >
                <MenuIcon size={16} />
                <span>Agents</span>
              </button>

              <div className="hidden items-center gap-2 sm:flex">
                <BrandMark
                  src={activeTool.logo}
                  alt={activeTool.label}
                  rounded={activeTool.rounded}
                />
                <span className="truncate text-sm font-semibold text-ink">
                  {activeTool.label}
                </span>
              </div>

              <span className="hidden text-dim sm:inline" aria-hidden="true">
                /
              </span>

              <nav
                aria-label="Section navigation"
                className="hidden items-center gap-1 md:flex"
              >
                {sub.map((s) => {
                  const isActive = s.key === section;
                  return (
                    <Link
                      key={s.key}
                      href={s.href}
                      aria-current={isActive ? "page" : undefined}
                      className={`rounded-sm px-3 py-1.5 text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-accent-soft text-accent"
                          : "text-muted hover:bg-subtle hover:text-ink"
                      }`}
                    >
                      {s.label}
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href={`${base}/search`}
                aria-label={`Search ${activeTool.label} sessions`}
                title="Jump to search (/)"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-sm border border-line-strong bg-canvas px-2.5 text-xs text-muted transition-colors hover:border-accent hover:text-ink md:min-h-[36px] md:min-w-0"
              >
                <SearchIcon size={14} />
                <span className="hidden sm:inline">Search</span>
                <kbd className="hidden rounded border border-line-strong bg-surface px-1.5 py-0.5 font-mono text-[10px] text-dim md:inline">
                  /
                </kbd>
              </Link>
              <ThemeToggle />
            </div>
          </div>

          {/* Mobile section bar (below md) */}
          <nav
            aria-label="Section navigation mobile"
            className="flex items-center gap-1 overflow-x-auto border-t border-line bg-canvas px-3 py-1.5 md:hidden"
          >
            {sub.map((s) => {
              const isActive = s.key === section;
              return (
                <Link
                  key={s.key}
                  href={s.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`inline-flex min-h-[44px] shrink-0 items-center rounded-sm px-3 text-xs font-medium transition-colors ${
                    isActive
                      ? "bg-accent-soft text-accent"
                      : "text-muted hover:bg-subtle hover:text-ink"
                  }`}
                >
                  {s.label}
                </Link>
              );
            })}
          </nav>
        </header>

        <main
          id="main-content"
          className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}

export function SiteHeader({ activity }: { activity: LastActivity }) {
  return <AppShell activity={activity}>{null}</AppShell>;
}

function LastActive({ ms, active }: { ms: number | null; active: boolean }) {
  if (!ms) return null;
  return (
    <span
      suppressHydrationWarning
      title={`Last activity ${new Date(ms).toLocaleString()}`}
      className={`shrink-0 font-mono text-[11px] tabular-nums ${
        active ? "text-accent-ink" : "text-dim"
      }`}
    >
      {formatDuration(Date.now() - ms)}
    </span>
  );
}

function BrandMark({
  src,
  alt,
  rounded,
}: {
  src: string;
  alt: string;
  rounded?: boolean;
}) {
  // eslint-disable-next-line @next/next/no-img-element
  return (
    <img
      src={src}
      alt={alt}
      width={18}
      height={18}
      className={`h-[18px] w-[18px] shrink-0 object-contain${rounded ? " logo-mark" : ""}`}
    />
  );
}
