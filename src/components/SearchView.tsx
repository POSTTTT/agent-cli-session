import Link from "next/link";
import { formatRelative } from "@/lib/format";
import { SearchIcon } from "./Icons";

export interface SearchHit {
  projectId: string;
  sessionId: string;
  mtime: number;
  snippet: string;
  projectPath: string;
  href: string;
  showSessionId?: boolean;
}

export function SearchView({
  title,
  action,
  dataSourceLabel,
  descriptionDetail,
  placeholder,
  query,
  results,
}: {
  title: string;
  action: string;
  dataSourceLabel: string;
  descriptionDetail: string;
  placeholder: string;
  query: string;
  results: SearchHit[];
}) {
  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-ink">{title}</h1>
      <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-muted">
        Searches{" "}
        <code className="rounded border border-line bg-code px-1.5 py-0.5 font-mono text-xs text-ink">
          {dataSourceLabel}
        </code>{" "}
        with case-insensitive substring matching: {descriptionDetail}
      </p>

      <form action={action} className="mt-5 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <SearchIcon
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-dim"
          />
          <input
            name="q"
            defaultValue={query}
            placeholder={placeholder}
            aria-label={placeholder}
            autoFocus
            className="min-h-[44px] w-full rounded-sm border border-line-strong bg-surface pl-9 pr-4 text-sm text-ink transition-colors focus:border-accent"
          />
        </div>
        <button
          type="submit"
          className="inline-flex min-h-[44px] items-center justify-center rounded-sm bg-accent-solid px-5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
        >
          Search
        </button>
      </form>

      {!query && (
        <div className="mt-6 rounded-md border border-line bg-surface px-6 py-8 text-center">
          <p className="text-sm font-medium text-ink">
            Enter a keyword, file path, error string, or session ID.
          </p>
          <p className="mt-1 text-xs text-dim">
            Results return up to 100 matching sessions sorted by most recent activity.
          </p>
        </div>
      )}

      {query && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
          <p>
            <span className="font-mono font-semibold text-ink tabular-nums">
              {results.length}
            </span>{" "}
            result{results.length === 1 ? "" : "s"} for{" "}
            <code className="rounded border border-line bg-code px-1.5 py-0.5 font-mono text-xs text-accent">
              {query}
            </code>
          </p>
          <Link
            href={action}
            className="text-xs font-medium text-dim hover:text-accent hover:underline"
          >
            Clear search
          </Link>
        </div>
      )}

      {query && results.length === 0 && (
        <div className="mt-4 rounded-md border border-line bg-surface px-6 py-10 text-center">
          <p className="text-sm font-medium text-ink">
            No matching transcripts found for &ldquo;{query}&rdquo;.
          </p>
          <p className="mt-1 text-xs text-dim">
            Try a shorter substring, check another agent in the sidebar, or clear the query.
          </p>
        </div>
      )}

      {results.length > 0 && (
        <div className="mt-4 space-y-2.5">
          {results.map((r) => (
            <Link
              key={`${r.projectId}/${r.sessionId}`}
              href={r.href}
              className="block rounded-md border border-line bg-surface p-4 transition-colors hover:border-line-strong hover:bg-subtle/40"
            >
              <div className="truncate font-mono text-xs font-medium text-accent">
                {r.projectPath}
              </div>
              <div
                className="mt-1 font-mono text-xs text-dim tabular-nums"
                suppressHydrationWarning
              >
                {r.showSessionId ? `${r.sessionId} · ` : ""}
                {formatRelative(r.mtime)}
              </div>
              <div className="mt-1.5 truncate text-sm text-ink">
                ...{r.snippet}...
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
