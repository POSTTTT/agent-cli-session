import React from "react";

export function Markdown({ text }: { text: string }) {
  const blocks = parseBlocksCached(text);
  return (
    <div className="space-y-2.5 text-sm leading-relaxed text-ink">
      {blocks.map((b, i) => renderBlock(b, i))}
    </div>
  );
}

const PARSE_CACHE = new Map<string, Block[]>();
const PARSE_CACHE_MAX = 2000;

function parseBlocksCached(text: string): Block[] {
  const hit = PARSE_CACHE.get(text);
  if (hit) return hit;
  const blocks = parseBlocks(text);
  if (PARSE_CACHE.size >= PARSE_CACHE_MAX) {
    const oldest = PARSE_CACHE.keys().next().value;
    if (oldest !== undefined) PARSE_CACHE.delete(oldest);
  }
  PARSE_CACHE.set(text, blocks);
  return blocks;
}

type Block =
  | { kind: "p"; text: string }
  | { kind: "h"; level: number; text: string }
  | { kind: "ul"; items: string[] }
  | { kind: "ol"; items: string[] }
  | { kind: "code"; lang: string; text: string }
  | { kind: "quote"; text: string };

function parseBlocks(src: string): Block[] {
  const lines = src.replace(/\r\n/g, "\n").split("\n");
  const out: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    const fence = /^```(\w*)\s*$/.exec(line);
    if (fence) {
      const lang = fence[1] ?? "";
      const buf: string[] = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) {
        buf.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      out.push({ kind: "code", lang, text: buf.join("\n") });
      continue;
    }

    const heading = /^(#{1,6})\s+(.*)$/.exec(line);
    if (heading) {
      out.push({ kind: "h", level: heading[1].length, text: heading[2] });
      i++;
      continue;
    }

    if (/^>\s?/.test(line)) {
      const buf: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        buf.push(lines[i].replace(/^>\s?/, ""));
        i++;
      }
      out.push({ kind: "quote", text: buf.join("\n") });
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, ""));
        i++;
      }
      out.push({ kind: "ul", items });
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ""));
        i++;
      }
      out.push({ kind: "ol", items });
      continue;
    }

    if (line.trim() === "") {
      i++;
      continue;
    }

    const buf: string[] = [line];
    i++;
    while (i < lines.length) {
      const nxt = lines[i];
      if (
        nxt.trim() === "" ||
        /^```/.test(nxt) ||
        /^#{1,6}\s/.test(nxt) ||
        /^>\s?/.test(nxt) ||
        /^\s*[-*]\s+/.test(nxt) ||
        /^\s*\d+\.\s+/.test(nxt)
      )
        break;
      buf.push(nxt);
      i++;
    }
    out.push({ kind: "p", text: buf.join("\n") });
  }
  return out;
}

function renderBlock(b: Block, key: number): React.ReactNode {
  switch (b.kind) {
    case "h": {
      const cls =
        b.level <= 2
          ? "text-base font-semibold text-ink"
          : b.level === 3
            ? "text-sm font-semibold text-ink"
            : "text-sm font-medium text-ink";
      return (
        <div key={key} className={cls}>
          {renderInline(b.text)}
        </div>
      );
    }
    case "code":
      return (
        <pre
          key={key}
          className="overflow-x-auto rounded-sm border border-line bg-code p-3 font-mono text-xs leading-relaxed text-ink"
        >
          {b.text}
        </pre>
      );
    case "ul":
      return (
        <ul key={key} className="ml-1 list-disc space-y-1 pl-4">
          {b.items.map((it, i) => (
            <li key={i}>{renderInline(it)}</li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol key={key} className="ml-1 list-decimal space-y-1 pl-5">
          {b.items.map((it, i) => (
            <li key={i}>{renderInline(it)}</li>
          ))}
        </ol>
      );
    case "quote":
      return (
        <blockquote
          key={key}
          className="border-l-2 border-accent-line pl-3 text-muted"
        >
          {renderInline(b.text)}
        </blockquote>
      );
    case "p":
    default:
      return (
        <p key={key} className="whitespace-pre-wrap break-words">
          {renderInline(b.text)}
        </p>
      );
  }
}

function renderInline(text: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let i = 0;
  let buf = "";
  const flush = () => {
    if (buf) {
      out.push(buf);
      buf = "";
    }
  };

  while (i < text.length) {
    const ch = text[i];

    if (ch === "`") {
      const end = text.indexOf("`", i + 1);
      if (end !== -1) {
        flush();
        out.push(
          <code
            key={out.length}
            className="rounded border border-line bg-code px-1.5 py-0.5 font-mono text-[12px] text-accent"
          >
            {text.slice(i + 1, end)}
          </code>,
        );
        i = end + 1;
        continue;
      }
    }

    if (ch === "*" && text[i + 1] === "*") {
      const end = text.indexOf("**", i + 2);
      if (end !== -1) {
        flush();
        out.push(
          <strong key={out.length} className="font-semibold text-ink">
            {renderInline(text.slice(i + 2, end))}
          </strong>,
        );
        i = end + 2;
        continue;
      }
    }

    if ((ch === "*" || ch === "_") && text[i + 1] !== ch) {
      const end = text.indexOf(ch, i + 1);
      if (end !== -1 && end > i + 1) {
        const inner = text.slice(i + 1, end);
        if (!/\s/.test(inner[0]) && !/\s/.test(inner[inner.length - 1])) {
          flush();
          out.push(
            <em key={out.length} className="italic">
              {renderInline(inner)}
            </em>,
          );
          i = end + 1;
          continue;
        }
      }
    }

    if (ch === "[") {
      const linkMatch = /^\[([^\]]+)\]\(([^)\s]+)\)/.exec(text.slice(i));
      if (linkMatch) {
        flush();
        out.push(
          <a
            key={out.length}
            href={linkMatch[2]}
            target="_blank"
            rel="noreferrer"
            className="text-accent underline hover:opacity-80"
          >
            {linkMatch[1]}
          </a>,
        );
        i += linkMatch[0].length;
        continue;
      }
    }

    buf += ch;
    i++;
  }
  flush();
  return out;
}
