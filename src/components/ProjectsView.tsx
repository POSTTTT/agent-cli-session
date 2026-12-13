"use client";

import { useEffect, useState } from "react";
import type { ProjectSummary } from "@/lib/sessions";
import { ProjectsTable } from "./ProjectsTable";
import { ProjectsTree } from "./ProjectsTree";
import { TableIcon, TreeIcon } from "./Icons";

type View = "table" | "tree";

const STORAGE_KEY = "projects-view";

export function ProjectsView({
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
  const [view, setView] = useState<View>("table");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "tree" || saved === "table") setView(saved);
    } catch {
      // Ignore storage failures.
    }
  }, []);

  const change = (v: View) => {
    setView(v);
    try {
      window.localStorage.setItem(STORAGE_KEY, v);
    } catch {
      // Ignore storage failures.
    }
  };

  return (
    <div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Projects view mode"
          className="inline-flex rounded-sm border border-line-strong bg-surface p-0.5 text-xs"
        >
          {(
            [
              { key: "table" as View, label: "Table", icon: <TableIcon size={14} /> },
              { key: "tree" as View, label: "Folder tree", icon: <TreeIcon size={14} /> },
            ]
          ).map((item) => {
            const active = view === item.key;
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={active}
                onClick={() => change(item.key)}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-sm px-3 font-medium transition-colors md:min-h-[32px] ${
                  active
                    ? "bg-accent-solid text-accent-ink"
                    : "text-muted hover:text-ink"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {view === "table" ? (
        <ProjectsTable
          projects={projects}
          basePath={basePath}
          deletePrefix={deletePrefix}
          emptyLabel={emptyLabel}
        />
      ) : (
        <ProjectsTree
          projects={projects}
          basePath={basePath}
          deletePrefix={deletePrefix}
          emptyLabel={emptyLabel}
        />
      )}
    </div>
  );
}
