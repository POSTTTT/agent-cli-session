"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  renameSession,
  renameCodexSession,
  renameGeminiSession,
  renameOpencodeSession,
  renameAgentSession,
} from "@/app/actions";
import { AlertIcon, CheckIcon, CloseIcon, PencilIcon } from "./Icons";

export function SessionTitle({
  projectId,
  sessionId,
  alias,
  aiTitle,
  customTitle,
  firstUserPrompt,
  basePath = "/p",
  kind = "claude",
}: {
  projectId: string;
  sessionId: string;
  alias: string | null;
  aiTitle?: string | null;
  customTitle?: string | null;
  firstUserPrompt: string | null;
  basePath?: string;
  kind?: string;
}) {
  const [editing, setEditing] = useState(false);
  const customName = customTitle ?? alias ?? "";
  const [value, setValue] = useState(customName);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();

  const displayed =
    customTitle ?? alias ?? aiTitle ?? firstUserPrompt ?? "(untitled session)";
  const source: "named" | "ai" | "prompt" | "none" =
    customTitle || alias
      ? "named"
      : aiTitle
        ? "ai"
        : firstUserPrompt
          ? "prompt"
          : "none";
  const href = `${basePath}/${encodeURIComponent(projectId)}/s/${sessionId}`;

  const save = (next: string) => {
    setError(null);
    start(async () => {
      try {
        if (kind === "codex") await renameCodexSession(projectId, sessionId, next);
        else if (kind === "gemini")
          await renameGeminiSession(projectId, sessionId, next);
        else if (kind === "opencode")
          await renameOpencodeSession(projectId, sessionId, next);
        else if (kind === "claude") await renameSession(projectId, sessionId, next);
        else await renameAgentSession(kind, projectId, sessionId, next);
        setEditing(false);
        router.refresh();
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Could not save title. Check file permissions and retry.",
        );
      }
    });
  };

  if (editing) {
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <input
            autoFocus
            aria-label="Session title"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") save(value);
              if (e.key === "Escape") {
                setEditing(false);
                setValue(customName);
                setError(null);
              }
            }}
            placeholder="Custom title (leave blank to use first prompt)"
            className="min-h-[44px] min-w-[200px] flex-1 rounded-sm border border-line-strong bg-canvas px-3 text-sm text-ink transition-colors focus:border-accent md:min-h-[34px]"
          />
          <button
            type="button"
            disabled={pending}
            onClick={() => save(value)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-sm bg-accent-solid px-3 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-hover disabled:opacity-50 md:min-h-[34px]"
          >
            <CheckIcon size={13} />
            <span>{pending ? "Saving..." : "Save"}</span>
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              setEditing(false);
              setValue(customName);
              setError(null);
            }}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-sm border border-line-strong bg-surface px-3 text-xs font-medium text-muted transition-colors hover:text-ink md:min-h-[34px]"
          >
            <CloseIcon size={13} />
            <span>Cancel</span>
          </button>
        </div>
        {error && (
          <div
            role="alert"
            className="flex items-center gap-1.5 text-xs text-danger"
          >
            <AlertIcon size={13} />
            <span>{error}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href={href}
        className="block min-w-0 flex-1 truncate text-sm font-semibold text-accent transition-colors hover:underline"
      >
        {source === "named" && (
          <span className="mr-2 inline-block rounded-sm border border-accent-line bg-accent-soft px-1.5 py-0.5 align-middle font-mono text-[10px] font-medium uppercase tracking-wide text-accent">
            named
          </span>
        )}
        {source === "ai" && (
          <span className="mr-2 inline-block rounded-sm border border-line-strong bg-subtle px-1.5 py-0.5 align-middle font-mono text-[10px] font-medium uppercase tracking-wide text-muted">
            auto
          </span>
        )}
        <span>{displayed}</span>
      </Link>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          setError(null);
          setEditing(true);
        }}
        aria-label="Rename session"
        title="Rename session"
        className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-sm border border-line-strong bg-surface px-2.5 text-xs font-medium text-muted transition-colors hover:border-accent hover:text-ink md:min-h-[32px]"
      >
        <PencilIcon size={13} />
        <span className="hidden sm:inline">Rename</span>
      </button>
    </div>
  );
}
