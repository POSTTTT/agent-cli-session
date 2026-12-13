import Link from "next/link";
import type { ProjectSummary } from "@/lib/sessions";
import { formatBytes, formatNumber } from "@/lib/format";
import { BarChartIcon } from "./Icons";

export function StatsView({
  title,
  inputLabel = "Input tokens",
  stats,
  projects,
  projectBasePath,
}: {
  title: string;
  inputLabel?: string;
  stats: {
    projects: number;
    sessions: number;
    totalBytes: number;
    totalInputTokens: number;
    totalOutputTokens: number;
  };
  projects: ProjectSummary[];
  projectBasePath: string;
}) {
  const topBySize = [...projects]
    .sort((a, b) => b.totalBytes - a.totalBytes)
    .slice(0, 8);
  const maxBytes = topBySize[0]?.totalBytes ?? 0;

  const totalTokens = stats.totalInputTokens + stats.totalOutputTokens;
  const inputShare =
    totalTokens > 0 ? Math.round((stats.totalInputTokens / totalTokens) * 100) : 0;
  const outputShare = totalTokens > 0 ? 100 - inputShare : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">{title}</h1>
        <p className="mt-1 text-sm text-muted">
          Disk footprint and token volume computed directly from local session logs.
        </p>
      </div>

      {/* Focal summary band: 2 primary footprint metrics + 3 supporting counts */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="rounded-md border border-accent-line bg-surface p-5 lg:col-span-5">
          <div className="text-xs font-semibold uppercase tracking-wide text-dim">
            Total log storage
          </div>
          <div className="mt-2 font-mono text-3xl font-semibold text-accent tabular-nums">
            {formatBytes(stats.totalBytes)}
          </div>
          <div className="mt-3 flex flex-wrap gap-4 border-t border-line pt-3 font-mono text-xs text-muted tabular-nums">
            <span>{formatNumber(stats.projects)} projects</span>
            <span>{formatNumber(stats.sessions)} sessions</span>
          </div>
        </div>

        <div className="rounded-md border border-line bg-surface p-5 lg:col-span-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="text-xs font-semibold uppercase tracking-wide text-dim">
              Token split ({inputLabel.toLowerCase()} vs output)
            </div>
            <div className="font-mono text-xs text-muted tabular-nums">
              {formatNumber(totalTokens)} total
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-dim">{inputLabel}</div>
              <div className="mt-1 font-mono text-xl font-semibold text-ink tabular-nums">
                {formatNumber(stats.totalInputTokens)}
              </div>
              <div className="mt-0.5 font-mono text-xs text-dim tabular-nums">
                {inputShare}% share
              </div>
            </div>
            <div>
              <div className="text-xs text-dim">Output tokens</div>
              <div className="mt-1 font-mono text-xl font-semibold text-agent tabular-nums">
                {formatNumber(stats.totalOutputTokens)}
              </div>
              <div className="mt-0.5 font-mono text-xs text-dim tabular-nums">
                {outputShare}% share
              </div>
            </div>
          </div>

          {totalTokens > 0 && (
            <div
              className="mt-4 flex h-2.5 overflow-hidden rounded-sm bg-subtle"
              aria-label={`Token ratio: ${inputShare}% ${inputLabel}, ${outputShare}% output`}
            >
              <div
                className="bg-accent-solid"
                style={{ width: `${inputShare}%` }}
              />
              <div
                className="bg-agent"
                style={{ width: `${outputShare}%` }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Actionable question: which projects consume the most local storage? */}
      <section className="rounded-md border border-line bg-surface p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-ink">
              Largest projects by log size
            </h2>
            <p className="mt-0.5 text-xs text-dim">
              Open a project to inspect or prune heavy transcripts.
            </p>
          </div>
          <BarChartIcon size={18} className="text-dim" />
        </div>

        {topBySize.length === 0 ? (
          <p className="mt-6 rounded-sm border border-line bg-canvas px-4 py-6 text-center text-sm text-dim">
            No local projects recorded yet for this agent.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {topBySize.map((p) => {
              const pct =
                maxBytes > 0 ? Math.max(4, Math.round((p.totalBytes / maxBytes) * 100)) : 0;
              return (
                <div key={p.id} className="space-y-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                    <Link
                      href={`${projectBasePath}/${encodeURIComponent(p.id)}`}
                      className="min-w-0 flex-1 truncate font-mono font-medium text-accent hover:underline"
                      title={p.decodedPath}
                    >
                      {p.decodedPath}
                    </Link>
                    <span className="shrink-0 font-mono text-muted tabular-nums">
                      {formatBytes(p.totalBytes)} ({p.sessionCount} sess)
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-sm bg-subtle">
                    <div
                      className="h-full bg-accent-solid"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
