"use client";

import Link from "next/link";
import { Fragment, useState } from "react";
import { formatBytes, formatNumber, formatRelative } from "@/lib/format";
import { DeleteButton } from "@/components/DeleteButton";
import { SessionTitle } from "@/components/SessionTitle";
import { sortSessions } from "@/lib/recent";
import type { RecentSession, SessionSort } from "@/lib/recent";

/**
 * The flat session list behind every tool's Sessions tab, newest first unless
 * re-sorted. Same card as a project's session list, plus the project it belongs to — that
 * context is the only thing lost by leaving the project view.
 */
export function SessionsList({
  sessions,
  basePath,
  projectBasePath,
  deletePrefix,
  kind,
}: {
  sessions: RecentSession[];
  /** Session links: `${basePath}/<projectId>/s/<sessionId>`. */
  basePath: string;
  /** Project links: `${projectBasePath}/<projectId>`. */
  projectBasePath: string;
  /** Delete targets: `${deletePrefix}<projectId>:<sessionId>`. */
  deletePrefix: string;
  kind: string;
}) {
  const [sort, setSort] = useState<SessionSort>("newest");

  if (sessions.length === 0)
    return (
      <div className="mt-6 rounded-lg border border-white/10 px-4 py-8 text-center text-white/50">
        No sessions yet.
      </div>
    );

  // Only OpenBot's list mixes providers; everywhere else they'd all be equal.
  const sorts: SessionSort[] = sessions.some((s) => s.route)
    ? ["newest", "model", "provider"]
    : ["newest", "model"];

  const groupOf = (s: RecentSession) =>
    sort === "newest"
      ? null
      : ((sort === "model" ? s.model : s.route?.provider) ?? "Unknown");
  const sorted = sortSessions(sessions, sort);

  return (
    <div className="mt-4 space-y-3">
      <div
        role="group"
        aria-label="Sort sessions by"
        className="inline-flex rounded-md border border-white/10 bg-white/[0.03] p-0.5 text-xs"
      >
        {sorts.map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={sort === v}
            onClick={() => setSort(v)}
            className={`rounded px-3 py-1 capitalize ${
              sort === v
                ? "bg-white/10 text-white"
                : "text-white/60 hover:text-white"
            }`}
          >
            {v}
          </button>
        ))}
      </div>
      {sorted.map((s, i) => (
        <Fragment key={`${s.route?.kind}:${s.projectId}:${s.sessionId}`}>
          {groupOf(s) && (i === 0 || groupOf(s) !== groupOf(sorted[i - 1])) && (
            <h2 className="flex items-center gap-3 pt-5 text-base font-semibold">
              {groupOf(s)}
              <span aria-hidden className="h-0.5 flex-1 bg-[#e0a23c]" />
            </h2>
          )}
          <div
            className="rounded-lg border border-white/10 bg-white/[0.02] p-4 hover:border-white/20"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <SessionTitle
                  projectId={s.projectId}
                  sessionId={s.sessionId}
                  alias={s.alias}
                  // Codex has no auto-title: it puts the CLI picker's name in
                  // threadName and keeps the session uuid in aiTitle, which is
                  // an id, not a title.
                  aiTitle={s.threadName !== undefined ? s.threadName : s.aiTitle}
                  customTitle={s.customTitle}
                  firstUserPrompt={s.firstUserPrompt}
                  basePath={s.route?.basePath ?? basePath}
                  kind={s.route?.kind ?? kind}
                />
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/50">
                  <span suppressHydrationWarning>{formatRelative(s.mtime)}</span>
                  <span>{s.messageCount} msgs</span>
                  <span>{formatBytes(s.bytes)}</span>
                  {s.route && <span>{s.route.provider}</span>}
                  {s.model && <span className="font-mono">{s.model}</span>}
                  {s.gitBranch && (
                    <span className="font-mono">⎇ {s.gitBranch}</span>
                  )}
                  <span>
                    {formatNumber(s.inputTokens)} in /{" "}
                    {formatNumber(s.outputTokens)} out
                  </span>
                </div>
                <Link
                  href={`${s.route?.basePath ?? projectBasePath}/${encodeURIComponent(s.projectId)}`}
                  className="mt-1 block truncate font-mono text-[11px] text-white/35 hover:text-white/70"
                >
                  {s.projectPath}
                </Link>
              </div>
              <DeleteButton
                target={`${s.route?.deletePrefix ?? deletePrefix}${s.projectId}:${s.sessionId}`}
                label="Delete"
                confirm="Permanently delete this session? This cannot be undone."
              />
            </div>
          </div>
        </Fragment>
      ))}
    </div>
  );
}
