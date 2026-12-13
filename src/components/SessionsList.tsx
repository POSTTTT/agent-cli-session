"use client";

import Link from "next/link";
import { Fragment, useState } from "react";
import { formatBytes, formatNumber, formatRelative } from "@/lib/format";
import { DeleteButton } from "@/components/DeleteButton";
import { SessionTitle } from "@/components/SessionTitle";
import { sortSessions } from "@/lib/recent";
import type { RecentSession, SessionSort } from "@/lib/recent";
import { FileTextIcon, GitBranchIcon } from "./Icons";

export function SessionsList({
  sessions,
  basePath,
  projectBasePath,
  deletePrefix,
  kind,
}: {
  sessions: RecentSession[];
  basePath: string;
  projectBasePath: string;
  deletePrefix: string;
  kind: string;
}) {
  const [sort, setSort] = useState<SessionSort>("newest");

  if (sessions.length === 0) {
    return (
      <div className="mt-6 rounded-md border border-line bg-surface px-6 py-10 text-center">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-md bg-subtle text-dim">
          <FileTextIcon size={20} />
        </div>
        <p className="mt-3 text-sm font-medium text-ink">
          No sessions recorded for this agent yet.
        </p>
        <p className="mt-1 text-xs text-dim">
          Run a prompt in this CLI tool or switch agents in the sidebar to inspect existing logs.
        </p>
      </div>
    );
  }

  const sorts: SessionSort[] = sessions.some((s) => s.route)
    ? ["newest", "model", "provider"]
    : ["newest", "model"];

  const groupOf = (s: RecentSession) =>
    sort === "newest"
      ? null
      : ((sort === "model" ? s.model : s.route?.provider) ?? "Unknown");
  const sorted = sortSessions(sessions, sort);

  return (
    <div className="mt-5 space-y-3">
      <div
        role="group"
        aria-label="Sort sessions by"
        className="inline-flex rounded-sm border border-line-strong bg-surface p-0.5 text-xs"
      >
        {sorts.map((v) => {
          const active = sort === v;
          return (
            <button
              key={v}
              type="button"
              aria-pressed={active}
              onClick={() => setSort(v)}
              className={`min-h-[40px] rounded-sm px-3 font-medium capitalize transition-colors md:min-h-[32px] ${
                active
                  ? "bg-accent-solid text-accent-ink"
                  : "text-muted hover:text-ink"
              }`}
            >
              {v}
            </button>
          );
        })}
      </div>

      {sorted.map((s, i) => (
        <Fragment key={`${s.route?.kind}:${s.projectId}:${s.sessionId}`}>
          {groupOf(s) && (i === 0 || groupOf(s) !== groupOf(sorted[i - 1])) && (
            <h2 className="flex items-center gap-3 pt-4 text-sm font-semibold text-ink">
              <span className="font-mono">{groupOf(s)}</span>
              <span aria-hidden="true" className="h-px flex-1 bg-line-strong" />
            </h2>
          )}
          <article className="rounded-md border border-line bg-surface p-4 transition-colors hover:border-line-strong">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
              <div className="min-w-0 flex-1">
                <SessionTitle
                  projectId={s.projectId}
                  sessionId={s.sessionId}
                  alias={s.alias}
                  aiTitle={s.threadName !== undefined ? s.threadName : s.aiTitle}
                  customTitle={s.customTitle}
                  firstUserPrompt={s.firstUserPrompt}
                  basePath={s.route?.basePath ?? basePath}
                  kind={s.route?.kind ?? kind}
                />
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                  <span suppressHydrationWarning>{formatRelative(s.mtime)}</span>
                  <span className="font-mono tabular-nums">{s.messageCount} msgs</span>
                  <span className="font-mono tabular-nums">{formatBytes(s.bytes)}</span>
                  {s.route && (
                    <span className="rounded-sm bg-subtle px-1.5 py-0.5 font-mono text-[11px] text-ink">
                      {s.route.provider}
                    </span>
                  )}
                  {s.model && <span className="font-mono text-dim">{s.model}</span>}
                  {s.gitBranch && (
                    <span className="inline-flex items-center gap-1 font-mono text-dim">
                      <GitBranchIcon size={12} />
                      <span>{s.gitBranch}</span>
                    </span>
                  )}
                  <span className="font-mono tabular-nums text-dim">
                    {formatNumber(s.inputTokens)} in / {formatNumber(s.outputTokens)} out
                  </span>
                </div>
                <Link
                  href={`${s.route?.basePath ?? projectBasePath}/${encodeURIComponent(s.projectId)}`}
                  className="mt-1.5 inline-block max-w-full truncate font-mono text-xs text-dim transition-colors hover:text-accent hover:underline"
                  title={s.projectPath}
                >
                  {s.projectPath}
                </Link>
              </div>
              <div className="flex shrink-0 justify-end">
                <DeleteButton
                  target={`${s.route?.deletePrefix ?? deletePrefix}${s.projectId}:${s.sessionId}`}
                  label="Delete"
                  confirm="Permanently delete this session? This cannot be undone."
                />
              </div>
            </div>
          </article>
        </Fragment>
      ))}
    </div>
  );
}
