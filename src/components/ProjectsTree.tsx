"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { ProjectSummary } from "@/lib/sessions";
import { formatBytes, formatDuration, formatRelative } from "@/lib/format";
import { DeleteButton } from "./DeleteButton";
import {
  type Node,
  sepOf,
  buildTree,
  collapse,
  countProjects,
} from "@/lib/pathtree";
import {
  ChevronDownIcon,
  ChevronRightIcon,
  FileTextIcon,
  FolderIcon,
  FolderOpenIcon,
} from "./Icons";

export function ProjectsTree({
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
  const tree = useMemo(() => {
    const sep = sepOf(projects);
    return collapse(buildTree(projects, sep), sep);
  }, [projects]);

  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => ({
    [""]: true,
  }));

  const toggle = (path: string) =>
    setExpanded((p) => ({ ...p, [path]: !p[path] }));

  if (tree.children.size === 0) {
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
    <div className="mt-5 rounded-md border border-line bg-surface">
      <div className="hidden items-center gap-3 border-b border-line bg-subtle px-4 py-2.5 text-xs font-semibold text-dim md:grid md:grid-cols-[minmax(0,1fr)_88px_96px_132px_104px]">
        <div>Path</div>
        <div className="text-right">Sessions</div>
        <div className="text-right">Size</div>
        <div className="text-right">Last activity</div>
        <div className="text-right">Action</div>
      </div>

      <div className="divide-y divide-line">
        {[...tree.children.entries()]
          .sort(([, a], [, b]) => sortNode(a, b))
          .map(([key, c]) => (
            <TreeRow
              key={key}
              node={c}
              depth={0}
              expanded={expanded}
              onToggle={toggle}
              basePath={basePath}
              deletePrefix={deletePrefix}
            />
          ))}
      </div>
    </div>
  );
}

function sortNode(a: Node, b: Node): number {
  const aLeaf = a.project ? 1 : 0;
  const bLeaf = b.project ? 1 : 0;
  if (aLeaf !== bLeaf) return aLeaf - bLeaf;
  return b.newest - a.newest;
}

function TreeRow({
  node,
  depth,
  expanded,
  onToggle,
  basePath,
  deletePrefix,
}: {
  node: Node;
  depth: number;
  expanded: Record<string, boolean>;
  onToggle: (k: string) => void;
  basePath: string;
  deletePrefix: string;
}) {
  const isOpen = !!expanded[node.fullPath];
  const indent = Math.min(depth, 5) * 16;

  if (node.project) {
    const p = node.project;
    return (
      <div className="flex flex-col gap-2 px-4 py-3 text-sm transition-colors hover:bg-subtle/60 md:grid md:grid-cols-[minmax(0,1fr)_88px_96px_132px_104px] md:items-center md:gap-3">
        <div
          className="flex min-w-0 items-center gap-2"
          style={{ paddingLeft: indent }}
        >
          <FileTextIcon size={15} className="text-dim" />
          <Link
            href={`${basePath}/${encodeURIComponent(p.id)}`}
            className="min-w-0 flex-1 truncate font-mono text-xs font-medium text-accent hover:underline"
            title={p.decodedPath}
          >
            {node.name}
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pl-6 font-mono text-xs text-muted tabular-nums md:contents">
          <div className="md:text-right md:text-ink">
            <span>{p.sessionCount}</span>
            <span className="ml-1 text-dim md:hidden">sessions</span>
          </div>
          <div className="md:text-right">{formatBytes(p.totalBytes)}</div>
          <div className="font-sans md:text-right" suppressHydrationWarning>
            {formatRelative(p.lastModified)}
          </div>
        </div>

        <div className="flex justify-end">
          <DeleteButton
            target={`${deletePrefix}${p.id}`}
            label="Delete"
            confirm={`Permanently delete project "${p.decodedPath}" and all its sessions? This cannot be undone.`}
          />
        </div>
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => onToggle(node.fullPath)}
        className="flex w-full flex-col gap-1.5 px-4 py-3 text-left text-sm transition-colors hover:bg-subtle/60 md:grid md:grid-cols-[minmax(0,1fr)_88px_96px_132px_104px] md:items-center md:gap-3"
      >
        <div
          className="flex min-w-0 items-center gap-2"
          style={{ paddingLeft: indent }}
        >
          <span className="text-dim">
            {isOpen ? <ChevronDownIcon size={14} /> : <ChevronRightIcon size={14} />}
          </span>
          <span className="text-accent">
            {isOpen ? <FolderOpenIcon size={15} /> : <FolderIcon size={15} />}
          </span>
          <span className="min-w-0 truncate font-mono text-xs font-semibold text-ink">
            {node.name}
          </span>
          <span className="shrink-0 rounded-sm bg-subtle px-1.5 py-0.5 font-mono text-[11px] text-dim">
            {countProjects(node)} proj
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pl-8 font-mono text-xs text-dim tabular-nums md:contents">
          <div className="md:text-right">{node.totalSessions}</div>
          <div className="md:text-right">{formatBytes(node.totalBytes)}</div>
          <div className="font-sans md:text-right" suppressHydrationWarning>
            {node.newest ? formatRelative(node.newest) : "-"}
          </div>
          <div className="md:text-right">
            {node.newest
              ? `${formatDuration(Date.now() - node.oldest)} span`
              : ""}
          </div>
        </div>
      </button>

      {isOpen &&
        [...node.children.entries()]
          .sort(([, a], [, b]) => sortNode(a, b))
          .map(([key, c]) => (
            <TreeRow
              key={key}
              node={c}
              depth={depth + 1}
              expanded={expanded}
              onToggle={onToggle}
              basePath={basePath}
              deletePrefix={deletePrefix}
            />
          ))}
    </>
  );
}
