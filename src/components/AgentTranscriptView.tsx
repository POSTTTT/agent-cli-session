"use client";

import { useMemo, useState } from "react";
import type { AgentEntry } from "@/lib/transcript";
import { Markdown } from "./Markdown";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  OutputReturnIcon,
  ReasoningIcon,
  ToolCallIcon,
} from "./Icons";

type Filter = "all" | "messages" | "tools";

export function AgentTranscriptView({
  entries,
  agentLabel = "Assistant",
}: {
  entries: AgentEntry[];
  agentLabel?: string;
}) {
  const [filter, setFilter] = useState<Filter>("messages");

  const outputByCallId = useMemo(() => {
    const m = new Map<string, string>();
    for (const e of entries) {
      if (e.kind === "tool_output" && e.callId) {
        m.set(e.callId, e.text ?? "");
      }
    }
    return m;
  }, [entries]);

  const filtered = useMemo(() => {
    if (filter === "all") return entries;
    if (filter === "tools") {
      return entries.filter((e) => e.kind === "tool_call");
    }
    return entries.filter((e) => e.kind === "user" || e.kind === "agent");
  }, [entries, filter]);

  return (
    <div className="mt-5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-line bg-surface p-1.5 shadow-sm md:sticky md:top-14 md:z-20">
        <div
          role="group"
          aria-label="Filter transcript entries"
          className="inline-flex gap-1"
        >
          {(["messages", "tools", "all"] as Filter[]).map((f) => {
            const active = filter === f;
            return (
              <button
                key={f}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(f)}
                className={`min-h-[40px] rounded-sm px-3 text-xs font-medium capitalize transition-colors md:min-h-[32px] ${
                  active
                    ? "bg-accent-solid text-accent-ink"
                    : "text-muted hover:bg-subtle hover:text-ink"
                }`}
              >
                {f}
              </button>
            );
          })}
        </div>
        <div className="pr-2 font-mono text-xs text-dim tabular-nums">
          {filtered.length} of {entries.length} entries
        </div>
      </div>

      <div className="mt-4 space-y-3" id="transcript-top">
        {filtered.map((e, i) => (
          <EntryCard
            key={i}
            entry={e}
            agentLabel={agentLabel}
            output={
              e.kind === "tool_call" && e.callId
                ? outputByCallId.get(e.callId)
                : undefined
            }
          />
        ))}
        {filtered.length === 0 && (
          <div className="rounded-md border border-line bg-surface px-6 py-10 text-center">
            <p className="text-sm font-medium text-ink">
              No entries match the &ldquo;{filter}&rdquo; filter.
            </p>
            <p className="mt-1 text-xs text-dim">
              {entries.length === 0
                ? "This session file contains no parsed transcript records."
                : "Switch to All to inspect reasoning, metadata, and raw records."}
            </p>
            {filter !== "all" && entries.length > 0 && (
              <button
                type="button"
                onClick={() => setFilter("all")}
                className="mt-3 inline-flex min-h-[40px] items-center rounded-sm border border-line-strong bg-canvas px-3 text-xs font-medium text-ink hover:border-accent hover:text-accent md:min-h-[34px]"
              >
                Show all entries
              </button>
            )}
          </div>
        )}
      </div>

      <ScrollFab />
    </div>
  );
}

function EntryCard({
  entry,
  output,
  agentLabel,
}: {
  entry: AgentEntry;
  output?: string;
  agentLabel: string;
}) {
  const [showRaw, setShowRaw] = useState(false);

  if (entry.kind === "user") {
    return (
      <article className="rounded-md border border-user-line bg-user-surface p-4">
        <Label text="User" className="text-accent" />
        <div className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-ink">
          {entry.text}
        </div>
        {entry.raw !== undefined && (
          <RawToggle raw={entry.raw} open={showRaw} onToggle={() => setShowRaw((v) => !v)} />
        )}
      </article>
    );
  }

  if (entry.kind === "agent") {
    return (
      <article className="rounded-md border border-line bg-surface p-4">
        <Label text={agentLabel} className="text-agent" />
        <div className="mt-2">
          <Markdown text={entry.text ?? ""} />
        </div>
        {entry.raw !== undefined && (
          <RawToggle raw={entry.raw} open={showRaw} onToggle={() => setShowRaw((v) => !v)} />
        )}
      </article>
    );
  }

  if (entry.kind === "reasoning") {
    return (
      <div className="rounded-md border border-line bg-subtle/60 px-3.5 py-2.5">
        <Collapsible
          summary={
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wide text-muted">
              <ReasoningIcon size={14} className="text-dim" />
              <span>Reasoning</span>
            </span>
          }
          defaultOpen={false}
        >
          <div className="mt-2 whitespace-pre-wrap border-t border-line pt-2 text-xs leading-relaxed text-muted">
            {entry.text ?? "(encrypted reasoning: not stored in plaintext)"}
          </div>
        </Collapsible>
      </div>
    );
  }

  if (entry.kind === "tool_call") {
    return (
      <article className="rounded-md border border-tool-line bg-tool-soft p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-sm border border-tool-line bg-surface px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-tool">
            <ToolCallIcon size={12} />
            <span>tool</span>
          </span>
          <span className="font-mono text-xs font-semibold text-ink">
            {entry.toolName}
          </span>
        </div>
        {entry.text && (
          <pre className="mt-2 overflow-x-auto rounded-sm border border-line bg-code p-2.5 font-mono text-xs text-muted">
            {entry.text}
          </pre>
        )}
        {output !== undefined && (
          <div className="mt-2 border-t border-tool-line pt-2">
            <Collapsible
              summary={
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-muted">
                  <OutputReturnIcon size={12} className="text-dim" />
                  <span>Output</span>
                </span>
              }
              defaultOpen={false}
            >
              <pre className="mt-2 max-h-96 overflow-auto rounded-sm border border-line bg-code p-2.5 font-mono text-xs text-ink">
                {output || "(empty)"}
              </pre>
            </Collapsible>
          </div>
        )}
      </article>
    );
  }

  if (entry.kind === "tool_output") {
    return (
      <article className="rounded-md border border-line bg-surface p-3.5">
        <Label text="Tool output" className="text-muted" />
        <pre className="mt-2 max-h-96 overflow-auto rounded-sm border border-line bg-code p-2.5 font-mono text-xs text-muted">
          {entry.text || "(empty)"}
        </pre>
      </article>
    );
  }

  if (entry.kind === "meta") {
    return (
      <div className="rounded-md border border-line bg-subtle/40 px-3.5 py-2.5 font-mono text-xs text-dim">
        {entry.text}
      </div>
    );
  }

  return (
    <div className="rounded-md border border-line bg-surface px-3.5 py-2.5">
      <Collapsible
        summary={
          <span className="font-mono text-xs text-dim">
            {rawLabel(entry.raw)}
          </span>
        }
        defaultOpen={false}
      >
        <pre className="mt-2 max-h-96 overflow-auto rounded-sm border border-line bg-code p-2.5 font-mono text-xs text-muted">
          {JSON.stringify(entry.raw, null, 2)}
        </pre>
      </Collapsible>
    </div>
  );
}

function RawToggle({
  raw,
  open,
  onToggle,
}: {
  raw: unknown;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="mt-3 border-t border-line/70 pt-2">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="inline-flex min-h-[32px] items-center gap-1 font-mono text-xs text-dim transition-colors hover:text-ink"
      >
        {open ? <ChevronDownIcon size={13} /> : <ChevronRightIcon size={13} />}
        <span>{open ? "Hide raw JSON" : "Show raw JSON"}</span>
      </button>
      {open && (
        <pre className="mt-2 max-h-96 overflow-auto rounded-sm border border-line bg-code p-3 font-mono text-xs leading-relaxed text-muted">
          {JSON.stringify(raw, null, 2)}
        </pre>
      )}
    </div>
  );
}

function rawLabel(raw: unknown): string {
  const o = raw as { type?: string; payload?: { type?: string } };
  const t = o?.type ?? "entry";
  const pt = o?.payload?.type;
  return pt ? `${t} · ${pt}` : t;
}

function Label({ text, className }: { text: string; className?: string }) {
  return (
    <span
      className={`font-mono text-xs font-semibold uppercase tracking-wide ${className ?? ""}`}
    >
      {text}
    </span>
  );
}

function Collapsible({
  summary,
  children,
  defaultOpen,
}: {
  summary: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(!!defaultOpen);
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-[36px] w-full items-center gap-1.5 text-left transition-colors hover:text-ink"
      >
        <span className="text-dim">
          {open ? <ChevronDownIcon size={13} /> : <ChevronRightIcon size={13} />}
        </span>
        {summary}
      </button>
      {open && children}
    </div>
  );
}

function ScrollFab() {
  return (
    <div className="fixed bottom-5 right-5 z-20 flex flex-col gap-2">
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-line-strong bg-surface text-ink shadow-elev transition-colors hover:border-accent hover:text-accent"
        title="Scroll to top"
        aria-label="Scroll to top"
      >
        <ArrowUpIcon size={17} />
      </button>
      <button
        type="button"
        onClick={() =>
          window.scrollTo({
            top: document.documentElement.scrollHeight,
            behavior: "smooth",
          })
        }
        className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-line-strong bg-surface text-ink shadow-elev transition-colors hover:border-accent hover:text-accent"
        title="Scroll to bottom"
        aria-label="Scroll to bottom"
      >
        <ArrowDownIcon size={17} />
      </button>
    </div>
  );
}
