"use client";

import { memo, useCallback, useMemo, useState } from "react";
import type { TranscriptEntry } from "@/lib/sessions";
import { Markdown } from "./Markdown";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CommandSlashIcon,
  OutputReturnIcon,
  ReasoningIcon,
  ToolCallIcon,
} from "./Icons";

type Filter = "all" | "messages" | "tools";

export function TranscriptView({ entries }: { entries: TranscriptEntry[] }) {
  const [filter, setFilter] = useState<Filter>("messages");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const toggle = useCallback((key: string) => {
    setExpanded((p) => ({ ...p, [key]: !p[key] }));
  }, []);

  const toolNameById = useMemo(() => {
    const m = new Map<string, string>();
    for (const e of entries) {
      const content = (e.raw as { message?: { content?: unknown } }).message
        ?.content;
      if (!Array.isArray(content)) continue;
      for (const c of content as { type?: string; id?: string; name?: string }[]) {
        if (c.type === "tool_use" && c.id && c.name) m.set(c.id, c.name);
      }
    }
    return m;
  }, [entries]);

  const toolResultById = useMemo(() => {
    const m = new Map<string, { text: string; isError: boolean }>();
    for (const e of entries) {
      const content = (e.raw as { message?: { content?: unknown } }).message
        ?.content;
      if (!Array.isArray(content)) continue;
      for (const c of content as {
        type?: string;
        tool_use_id?: string;
        content?: unknown;
        is_error?: boolean;
      }[]) {
        if (c.type !== "tool_result" || !c.tool_use_id) continue;
        const text =
          typeof c.content === "string"
            ? c.content
            : Array.isArray(c.content)
              ? (c.content as { text?: string }[])
                  .map((x) => (typeof x === "string" ? x : x.text ?? ""))
                  .join("\n")
              : JSON.stringify(c.content);
        m.set(c.tool_use_id, { text, isError: !!c.is_error });
      }
    }
    return m;
  }, [entries]);

  const filtered = useMemo(() => {
    if (filter === "all") return entries;
    if (filter === "messages")
      return entries.filter((e) => {
        if (e.type !== "user" && e.type !== "assistant") return false;
        const raw = e.raw as {
          isMeta?: boolean;
          message?: { content?: unknown };
        };
        if (raw.isMeta) return false;
        if (e.type === "user") {
          const c = raw.message?.content;
          if (
            Array.isArray(c) &&
            c.length > 0 &&
            c.every((x: { type?: string }) => x.type === "tool_result")
          )
            return false;
        }
        return true;
      });
    if (filter === "tools")
      return entries.filter((e) => {
        const raw = e.raw as { message?: { content?: unknown } };
        if (e.type !== "assistant" && e.type !== "user") return false;
        const content = raw.message?.content;
        return (
          Array.isArray(content) &&
          content.some(
            (c: { type?: string }) =>
              c.type === "tool_use" || c.type === "tool_result",
          )
        );
      });
    return entries;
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

      <div className="mt-4 space-y-3">
        {groupCommands(filtered).map((g, i) => {
          const key = `${g.entries[0].uuid ?? "x"}-${i}`;
          if (g.kind === "command") {
            return <CommandBlock key={key} entries={g.entries} />;
          }
          const e = g.entries[0];
          return (
            <EntryCard
              key={key}
              id={key}
              entry={e}
              toolNameById={toolNameById}
              toolResultById={toolResultById}
              isOpen={!!expanded[key]}
              onToggle={toggle}
            />
          );
        })}

        {filtered.length === 0 && (
          <div className="rounded-md border border-line bg-surface px-6 py-10 text-center">
            <p className="text-sm font-medium text-ink">
              No entries match the &ldquo;{filter}&rdquo; filter.
            </p>
            <p className="mt-1 text-xs text-dim">
              {entries.length === 0
                ? "This session file contains no parsed transcript records."
                : "Switch to All to inspect every recorded event in this session."}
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

type Group =
  | { kind: "single"; entries: [TranscriptEntry] }
  | { kind: "command"; entries: TranscriptEntry[] };

function userText(e: TranscriptEntry): string {
  const raw = e.raw as { message?: { content?: unknown } };
  const c = raw.message?.content;
  if (typeof c === "string") return c;
  if (Array.isArray(c))
    return c
      .map((p: { type?: string; text?: string }) =>
        p.type === "text" ? p.text ?? "" : "",
      )
      .join("\n");
  return "";
}

function isCommand(e: TranscriptEntry): boolean {
  return e.type === "user" && /<command-name>/i.test(userText(e));
}

function isCommandOutput(e: TranscriptEntry): boolean {
  return (
    e.type === "user" &&
    /<(local-)?command-(stdout|stderr)>/i.test(userText(e))
  );
}

function groupCommands(entries: TranscriptEntry[]): Group[] {
  const out: Group[] = [];
  let i = 0;
  while (i < entries.length) {
    const e = entries[i];
    if (isCommand(e)) {
      const group: TranscriptEntry[] = [e];
      let j = i + 1;
      while (j < entries.length && isCommandOutput(entries[j])) {
        group.push(entries[j]);
        j++;
      }
      out.push({ kind: "command", entries: group });
      i = j;
    } else {
      out.push({ kind: "single", entries: [e] });
      i++;
    }
  }
  return out;
}

function parseCommandFields(text: string): { name: string; args: string } {
  const name = /<command-name>([\s\S]*?)<\/command-name>/i.exec(text)?.[1] ?? "";
  const args = /<command-args>([\s\S]*?)<\/command-args>/i.exec(text)?.[1] ?? "";
  return { name: name.trim(), args: args.trim() };
}

function parseOutputFields(text: string): { stdout: string; stderr: string } {
  const stdout =
    /<(?:local-)?command-stdout>([\s\S]*?)<\/(?:local-)?command-stdout>/i.exec(
      text,
    )?.[1] ?? "";
  const stderr =
    /<(?:local-)?command-stderr>([\s\S]*?)<\/(?:local-)?command-stderr>/i.exec(
      text,
    )?.[1] ?? "";
  return { stdout: stdout.trim(), stderr: stderr.trim() };
}

function CommandBlock({ entries }: { entries: TranscriptEntry[] }) {
  const cmd = parseCommandFields(userText(entries[0]));
  const outputs = entries.slice(1).map((e) => parseOutputFields(userText(e)));
  const cmdName = cmd.name.replace(/^\/+/, "");
  return (
    <div className="rounded-md border border-accent-line bg-accent-soft p-3.5 font-mono text-xs">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 rounded-sm bg-accent-solid px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent-ink">
          <CommandSlashIcon size={11} />
          <span>command</span>
        </span>
        <span className="font-semibold text-ink">/{cmdName}</span>
        {cmd.args && <span className="text-muted">{cmd.args}</span>}
      </div>
      {outputs.map((o, i) => (
        <div key={i} className="mt-2.5 flex gap-2 pl-1">
          <OutputReturnIcon size={13} className="mt-0.5 text-dim" />
          <div className="min-w-0 flex-1 space-y-1.5">
            {o.stdout && (
              <pre className="whitespace-pre-wrap break-words rounded-sm bg-code p-2 text-ink">
                {stripAnsi(o.stdout)}
              </pre>
            )}
            {o.stderr && (
              <pre className="whitespace-pre-wrap break-words rounded-sm border border-danger-line bg-danger-soft p-2 text-danger">
                {stripAnsi(o.stderr)}
              </pre>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function stripAnsi(s: string): string {
  return s.replace(/\x1b\[[0-9;]*m/g, "");
}

const EntryCard = memo(function EntryCard({
  id,
  entry,
  toolNameById,
  toolResultById,
  isOpen,
  onToggle,
}: {
  id: string;
  entry: TranscriptEntry;
  toolNameById: Map<string, string>;
  toolResultById: Map<string, { text: string; isError: boolean }>;
  isOpen: boolean;
  onToggle: (id: string) => void;
}) {
  const raw = entry.raw as { isMeta?: boolean; message?: { content?: unknown } };
  const role = entry.role ?? entry.type;
  const content = raw.message?.content;

  const surfaceClass =
    role === "user"
      ? "border-user-line bg-user-surface"
      : "border-line bg-surface";

  const roleClass =
    role === "user"
      ? "text-accent"
      : role === "assistant"
        ? "text-agent"
        : "text-dim";

  return (
    <article className={`rounded-md border p-4 ${surfaceClass}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`font-mono font-semibold uppercase tracking-wide ${roleClass}`}>
            {role === "assistant" ? "Claude" : role}
          </span>
          {entry.model && (
            <span className="rounded-sm border border-line bg-subtle px-1.5 py-0.5 font-mono text-[11px] text-muted">
              {entry.model}
            </span>
          )}
          {raw.isMeta && (
            <span className="rounded-sm border border-line bg-subtle px-1.5 py-0.5 font-mono text-[11px] text-dim">
              meta
            </span>
          )}
        </div>
        <div className="font-mono text-[11px] text-dim tabular-nums">
          {entry.timestamp
            ? new Date(entry.timestamp).toLocaleTimeString()
            : ""}
        </div>
      </div>

      <div className="mt-2.5 space-y-2.5">
        {renderContent(content, toolNameById, toolResultById)}
      </div>

      <div className="mt-3 border-t border-line/70 pt-2">
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => onToggle(id)}
          className="inline-flex min-h-[32px] items-center gap-1 font-mono text-xs text-dim transition-colors hover:text-ink"
        >
          {isOpen ? <ChevronDownIcon size={13} /> : <ChevronRightIcon size={13} />}
          <span>{isOpen ? "Hide raw JSON" : "Show raw JSON"}</span>
        </button>
        {isOpen && (
          <pre className="mt-2 max-h-96 overflow-auto rounded-sm border border-line bg-code p-3 font-mono text-xs leading-relaxed text-muted">
            {JSON.stringify(entry.raw, null, 2)}
          </pre>
        )}
      </div>
    </article>
  );
});

function renderContent(
  content: unknown,
  toolNameById: Map<string, string>,
  toolResultById: Map<string, { text: string; isError: boolean }>,
) {
  if (typeof content === "string") {
    return renderText(content);
  }
  if (!Array.isArray(content)) return null;
  return content.map(
    (
      c: {
        type?: string;
        text?: string;
        thinking?: string;
        id?: string;
        name?: string;
        input?: unknown;
        content?: unknown;
        tool_use_id?: string;
        is_error?: boolean;
      },
      idx: number,
    ) => {
      if (c.type === "text") {
        return <div key={idx}>{renderText(c.text ?? "")}</div>;
      }
      if (c.type === "thinking") {
        return (
          <details
            key={idx}
            className="rounded-sm border border-line bg-subtle/60 px-3 py-2 text-xs text-muted"
          >
            <summary className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-muted hover:text-ink">
              <ReasoningIcon size={14} className="text-dim" />
              <span>Reasoning</span>
            </summary>
            <div className="mt-2 whitespace-pre-wrap border-t border-line pt-2 text-xs leading-relaxed text-muted">
              {c.thinking}
            </div>
          </details>
        );
      }
      if (c.type === "tool_use") {
        const result = c.id ? toolResultById.get(c.id) : undefined;
        return (
          <ToolUseBlock
            key={idx}
            name={c.name ?? "tool"}
            input={c.input}
            result={result}
          />
        );
      }
      if (c.type === "tool_result") {
        const text =
          typeof c.content === "string"
            ? c.content
            : Array.isArray(c.content)
              ? (c.content as { text?: string }[])
                  .map((x) => (typeof x === "string" ? x : x.text ?? ""))
                  .join("\n")
              : JSON.stringify(c.content);
        const toolName =
          (c.tool_use_id && toolNameById.get(c.tool_use_id)) || null;
        return (
          <div
            key={idx}
            className="rounded-sm border border-line bg-code p-2.5 text-xs"
          >
            <div className="flex items-center gap-1.5 font-mono text-muted">
              <OutputReturnIcon size={13} className="text-dim" />
              <span>{toolName ? `${toolName} result` : "Tool result"}</span>
              {c.is_error && (
                <span className="ml-1 rounded-sm border border-danger-line bg-danger-soft px-1.5 py-0.5 text-[10px] font-semibold uppercase text-danger">
                  error
                </span>
              )}
            </div>
            <pre className="mt-1.5 max-h-48 overflow-auto whitespace-pre-wrap font-mono text-xs text-muted">
              {text}
            </pre>
          </div>
        );
      }
      return (
        <div key={idx} className="font-mono text-xs text-dim">
          {c.type}
        </div>
      );
    },
  );
}

type Block =
  | { kind: "text"; text: string }
  | { kind: "tag"; name: string; body: string };

function parseBlocks(s: string): Block[] {
  const blocks: Block[] = [];
  const re = /<([a-z][a-z0-9-]*)>([\s\S]*?)<\/\1>/gi;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s)) !== null) {
    if (m.index > last) {
      const text = s.slice(last, m.index);
      if (text.trim()) blocks.push({ kind: "text", text });
    }
    blocks.push({ kind: "tag", name: m[1].toLowerCase(), body: m[2] });
    last = m.index + m[0].length;
  }
  if (last < s.length) {
    const text = s.slice(last);
    if (text.trim()) blocks.push({ kind: "text", text });
  }
  if (blocks.length === 0 && s.trim()) blocks.push({ kind: "text", text: s });
  return blocks;
}

function renderText(s: string) {
  const blocks = parseBlocks(s);
  if (blocks.length === 1 && blocks[0].kind === "text") {
    return <Markdown text={s} />;
  }
  const out: React.ReactNode[] = [];
  let i = 0;
  while (i < blocks.length) {
    const b = blocks[i];
    if (b.kind === "tag" && b.name === "command-name") {
      const group: Record<string, string> = {};
      while (
        i < blocks.length &&
        blocks[i].kind === "tag" &&
        (blocks[i] as { name: string }).name.startsWith("command-")
      ) {
        const t = blocks[i] as { name: string; body: string };
        group[t.name] = t.body.trim();
        i++;
      }
      out.push(
        <CommandCard
          key={`cmd-${i}`}
          name={group["command-name"] ?? ""}
          args={group["command-args"]}
        />,
      );
      continue;
    }
    if (b.kind === "tag") {
      out.push(<TagCard key={`tag-${i}`} name={b.name} body={b.body} />);
      i++;
      continue;
    }
    out.push(<Markdown key={`txt-${i}`} text={b.text} />);
    i++;
  }
  return <div className="space-y-2">{out}</div>;
}

function CommandCard({ name, args }: { name: string; args?: string }) {
  const cmd = name.replace(/^\/+/, "");
  return (
    <div className="inline-flex flex-wrap items-center gap-2 rounded-sm border border-accent-line bg-accent-soft px-2.5 py-1 text-xs">
      <span className="inline-flex items-center gap-1 rounded-sm bg-accent-solid px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-accent-ink">
        <CommandSlashIcon size={11} />
        <span>command</span>
      </span>
      <span className="font-mono font-semibold text-ink">/{cmd}</span>
      {args && <span className="font-mono text-muted">{args}</span>}
    </div>
  );
}

const FRIENDLY_TAGS: Record<string, { label: string; tone: string }> = {
  "local-command-stdout": { label: "command output", tone: "stdout" },
  "command-stdout": { label: "command output", tone: "stdout" },
  "local-command-stderr": { label: "command error", tone: "stderr" },
  "local-command-caveat": { label: "caveat", tone: "muted" },
  "system-reminder": { label: "system reminder", tone: "muted" },
  "user-prompt-submit-hook": { label: "submit hook", tone: "muted" },
  "user-memory-input": { label: "memory", tone: "muted" },
};

function TagCard({ name, body }: { name: string; body: string }) {
  const meta = FRIENDLY_TAGS[name];
  const tone =
    meta?.tone === "stdout"
      ? "border-line-strong bg-agent-soft text-ink"
      : meta?.tone === "stderr"
        ? "border-danger-line bg-danger-soft text-danger"
        : "border-line bg-subtle text-muted";
  const label = meta?.label ?? name;
  const trimmed = body.trim();
  const isEmpty = trimmed === "";

  return (
    <div className={`rounded-sm border px-3 py-2 text-xs ${tone}`}>
      <div className="font-mono text-[11px] font-semibold uppercase tracking-wide">
        {label}
      </div>
      {!isEmpty && (
        <pre className="mt-1.5 max-h-48 overflow-auto whitespace-pre-wrap break-words font-sans text-xs">
          {trimmed}
        </pre>
      )}
    </div>
  );
}

function ToolUseBlock({
  name,
  input,
  result,
}: {
  name: string;
  input: unknown;
  result?: { text: string; isError: boolean };
}) {
  const longResult = !!result && result.text.length > 200;
  const [open, setOpen] = useState(!longResult);
  const previewLine = result?.text.split("\n").find((l) => l.trim()) ?? "";
  const previewSnippet =
    previewLine.length > 120 ? `${previewLine.slice(0, 120)}...` : previewLine;

  return (
    <div className="overflow-hidden rounded-sm border border-tool-line bg-tool-soft text-xs">
      <div className="p-3">
        <div className="flex flex-wrap items-center gap-2 font-mono font-semibold text-tool">
          <ToolCallIcon size={14} />
          <span>{name}</span>
          {result?.isError && (
            <span className="rounded-sm border border-danger-line bg-danger-soft px-1.5 py-0.5 text-[10px] font-semibold uppercase text-danger">
              error
            </span>
          )}
        </div>
        <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap break-words rounded-sm border border-line bg-code p-2.5 font-mono text-xs text-muted">
          {JSON.stringify(input, null, 2)}
        </pre>
      </div>
      {result && (
        <div className="border-t border-tool-line bg-surface px-3 py-2">
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="flex min-h-[36px] w-full items-center gap-2 text-left font-mono text-xs text-muted transition-colors hover:text-ink"
          >
            {open ? <ChevronDownIcon size={13} /> : <ChevronRightIcon size={13} />}
            <OutputReturnIcon size={12} className="text-dim" />
            <span className="font-semibold">Result</span>
            {!open && previewSnippet && (
              <span className="ml-1 min-w-0 flex-1 truncate font-sans text-dim">
                {previewSnippet}
              </span>
            )}
            {!open && (
              <span className="ml-auto shrink-0 text-dim tabular-nums">
                {result.text.length.toLocaleString()} chars
              </span>
            )}
          </button>
          {open && (
            <pre
              className={`mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-sm border border-line bg-code p-2.5 font-mono text-xs ${
                result.isError ? "text-danger" : "text-ink"
              }`}
            >
              {result.text}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
