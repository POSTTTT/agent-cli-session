"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { ProjectSummary } from "@/lib/sessions";
import {
  formatBytes,
  formatDuration,
  formatRelative,
} from "@/lib/format";
import { DeleteButton } from "@/components/DeleteButton";
import { ChevronDownIcon, ChevronUpIcon, FolderIcon } from "./Icons";

type SortKey = "path" | "sessions" | "size" | "last" | "age";
type SortDir = "asc" | "desc";

const DEFAULT_DIR: Record<SortKey, SortDir> = {
  path: "asc",
  sessions: "desc",
  size: "desc",
  last: "desc",
  age: "desc",
};

export function ProjectsTable({
  projects,
  basePath = "/p",
  deletePrefix = "project:",
  emptyLabel = "No projects found in ~/.claude/projects",
}: {
  projects: ProjectSummary[];
  basePath?: string;
  deletePrefix?: string;
  emptyLabel?: string;
}) {
  const [sortKey, setSortKey] = useState<SortKey>("last");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const sorted = useMemo(() => {
    const arr = [...projects];
    arr.sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case "path":
          cmp = a.decodedPath.localeCompare(b.decodedPath);
          break;
        case "sessions":
          cmp = a.sessionCount - b.sessionCount;
          break;
        case "size":
          cmp = a.totalBytes - b.totalBytes;
          break;
        case "last":
          cmp = a.lastModified - b.lastModified;
          break;
        case "age":
          cmp = a.firstActivity - b.firstActivity;
          break;
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
    return arr;
  }, [projects, sortKey, sortDir]);

  const onSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(DEFAULT_DIR[key]);
    }
  };

  if (sorted.length === 0) {
    return (
      <div className="mt-5 rounded-md border border-line bg-surface px-6 py-10 text-center">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-md bg-subtle text-dim">
          <FolderIcon size={20} />
        </div>
        <p className="mt-3 text-sm font-medium text-ink">{emptyLabel}</p>
        <p className="mt-1 text-xs text-dim">
          Start a session in this CLI tool or pick another agent from the sidebar.
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Mobile stacked cards (below md) */}
      <div className="mt-4 space-y-3 md:hidden">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="shrink-0 text-dim">Sort:</span>
          {(
            [
              { key: "last" as SortKey, label: "Last activity" },
              { key: "sessions" as SortKey, label: "Sessions" },
              { key: "size" as SortKey, label: "Size" },
              { key: "path" as SortKey, label: "Path" },
            ]
          ).map((item) => {
            const active = sortKey === item.key;
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={active}
                onClick={() => onSort(item.key)}
                className={`inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-sm border px-2.5 font-medium ${
                  active
                    ? "border-accent-line bg-accent-soft text-accent"
                    : "border-line-strong bg-surface text-muted"
                }`}
              >
                <span>{item.label}</span>
                {active &&
                  (sortDir === "asc" ? (
                    <ChevronUpIcon size={12} />
                  ) : (
                    <ChevronDownIcon size={12} />
                  ))}
              </button>
            );
          })}
        </div>

        {sorted.map((p) => (
          <div
            key={p.id}
            className="rounded-md border border-line bg-surface p-4"
          >
            <Link
              href={`${basePath}/${encodeURIComponent(p.id)}`}
              className="block break-all font-mono text-xs font-medium text-accent hover:underline"
            >
              {p.decodedPath}
            </Link>
            <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-muted tabular-nums">
              <span>{p.sessionCount} sessions</span>
              <span>{formatBytes(p.totalBytes)}</span>
              <span suppressHydrationWarning>{formatRelative(p.lastModified)}</span>
              <span suppressHydrationWarning>
                {formatDuration(Date.now() - p.firstActivity)} old
              </span>
            </div>
            <div className="mt-3 flex justify-end">
              <DeleteButton
                target={`${deletePrefix}${p.id}`}
                label="Delete"
                confirm={`Permanently delete project "${p.decodedPath}" and all its sessions? This cannot be undone.`}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Tablet & desktop responsive table (md+) */}
      <div className="mt-5 hidden overflow-x-auto rounded-md border border-line bg-surface md:block">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead className="border-b border-line bg-subtle text-left text-xs font-semibold text-dim">
            <tr>
              <Th label="Path" col="path" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
              <Th label="Sessions" col="sessions" sortKey={sortKey} sortDir={sortDir} onSort={onSort} align="right" />
              <Th label="Size" col="size" sortKey={sortKey} sortDir={sortDir} onSort={onSort} align="right" />
              <Th label="Age" col="age" sortKey={sortKey} sortDir={sortDir} onSort={onSort} align="right" />
              <Th label="Last activity" col="last" sortKey={sortKey} sortDir={sortDir} onSort={onSort} align="right" />
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {sorted.map((p) => (
              <tr key={p.id} className="transition-colors hover:bg-subtle/60">
                <td className="max-w-[420px] px-4 py-3">
                  <Link
                    href={`${basePath}/${encodeURIComponent(p.id)}`}
                    className="block truncate font-mono text-xs font-medium text-accent hover:underline"
                    title={p.decodedPath}
                  >
                    {p.decodedPath}
                  </Link>
                </td>
                <td className="px-4 py-3 text-right font-mono text-xs text-ink tabular-nums">
                  {p.sessionCount}
                </td>
                <td className="px-4 py-3 text-right font-mono text-xs text-muted tabular-nums">
                  {formatBytes(p.totalBytes)}
                </td>
                <td
                  className="px-4 py-3 text-right font-mono text-xs text-muted tabular-nums"
                  title={new Date(p.firstActivity).toLocaleString()}
                  suppressHydrationWarning
                >
                  {formatDuration(Date.now() - p.firstActivity)}
                </td>
                <td
                  className="px-4 py-3 text-right text-xs text-muted"
                  suppressHydrationWarning
                >
                  {formatRelative(p.lastModified)}
                </td>
                <td className="px-4 py-3 text-right">
                  <DeleteButton
                    target={`${deletePrefix}${p.id}`}
                    label="Delete"
                    confirm={`Permanently delete project "${p.decodedPath}" and all its sessions? This cannot be undone.`}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function Th({
  label,
  col,
  sortKey,
  sortDir,
  onSort,
  align = "left",
}: {
  label: string;
  col: SortKey;
  sortKey: SortKey;
  sortDir: SortDir;
  onSort: (k: SortKey) => void;
  align?: "left" | "right";
}) {
  const active = sortKey === col;
  return (
    <th
      aria-sort={
        active ? (sortDir === "asc" ? "ascending" : "descending") : "none"
      }
      className={`px-4 py-3 ${align === "right" ? "text-right" : "text-left"}`}
    >
      <button
        type="button"
        onClick={() => onSort(col)}
        className={`inline-flex items-center gap-1 transition-colors hover:text-ink ${
          active ? "text-accent" : "text-dim"
        }`}
      >
        <span>{label}</span>
        {active &&
          (sortDir === "asc" ? (
            <ChevronUpIcon size={13} />
          ) : (
            <ChevronDownIcon size={13} />
          ))}
      </button>
    </th>
  );
}
