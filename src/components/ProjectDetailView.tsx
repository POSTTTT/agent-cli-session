import Link from "next/link";
import { formatBytes, formatNumber, formatRelative } from "@/lib/format";
import { DeleteButton } from "./DeleteButton";
import { SessionTitle } from "./SessionTitle";
import { CopyTextButton } from "./CopyTextButton";
import { ArrowLeftIcon, FileTextIcon, GitBranchIcon } from "./Icons";

export interface ProjectSessionItem {
  sessionId: string;
  alias: string | null;
  aiTitle?: string | null;
  customTitle?: string | null;
  firstUserPrompt: string | null;
  mtime: number;
  messageCount: number;
  bytes: number;
  model?: string | null;
  gitBranch?: string | null;
  inputTokens: number;
  outputTokens: number;
  subLabel: string;
  deleteTarget: string;
  deleteConfirm: string;
}

export function ProjectDetailView({
  backHref,
  backLabel,
  realPath,
  subtitleId,
  basePath,
  kind,
  projectId,
  tokenInputLabel = "in",
  sessions,
}: {
  backHref: string;
  backLabel: string;
  realPath: string;
  subtitleId?: string;
  basePath: string;
  kind: string;
  projectId: string;
  tokenInputLabel?: string;
  sessions: ProjectSessionItem[];
}) {
  return (
    <div>
      <Link
        href={backHref}
        className="inline-flex min-h-[36px] items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-accent"
      >
        <ArrowLeftIcon size={15} />
        <span>{backLabel}</span>
      </Link>

      <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="break-all font-mono text-xl font-semibold tracking-tight text-ink sm:text-2xl">
            {realPath}
          </h1>
          {subtitleId && (
            <p className="mt-1 break-all font-mono text-xs text-dim">
              {subtitleId}
            </p>
          )}
          <p className="mt-2 text-sm text-muted">
            {sessions.length} session{sessions.length === 1 ? "" : "s"}
          </p>
        </div>
        <CopyTextButton text={realPath} label="Copy path" />
      </div>

      <div className="mt-6 space-y-3">
        {sessions.map((s) => (
          <article
            key={s.sessionId}
            className="rounded-md border border-line bg-surface p-4 transition-colors hover:border-line-strong"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
              <div className="min-w-0 flex-1">
                <SessionTitle
                  projectId={projectId}
                  sessionId={s.sessionId}
                  alias={s.alias}
                  aiTitle={s.aiTitle ?? null}
                  customTitle={s.customTitle ?? null}
                  firstUserPrompt={s.firstUserPrompt}
                  basePath={basePath}
                  kind={kind}
                />
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                  <span suppressHydrationWarning>{formatRelative(s.mtime)}</span>
                  <span className="font-mono tabular-nums">
                    {s.messageCount} msgs
                  </span>
                  <span className="font-mono tabular-nums">
                    {formatBytes(s.bytes)}
                  </span>
                  {s.model && <span className="font-mono text-dim">{s.model}</span>}
                  {s.gitBranch && (
                    <span className="inline-flex items-center gap-1 font-mono text-dim">
                      <GitBranchIcon size={12} />
                      <span>{s.gitBranch}</span>
                    </span>
                  )}
                  <span className="font-mono text-dim tabular-nums">
                    {formatNumber(s.inputTokens)} {tokenInputLabel} /{" "}
                    {formatNumber(s.outputTokens)} out
                  </span>
                </div>
                <div className="mt-1.5 truncate font-mono text-xs text-dim">
                  {s.subLabel}
                </div>
              </div>
              <div className="flex shrink-0 justify-end">
                <DeleteButton
                  target={s.deleteTarget}
                  label="Delete"
                  confirm={s.deleteConfirm}
                />
              </div>
            </div>
          </article>
        ))}

        {sessions.length === 0 && (
          <div className="rounded-md border border-line bg-surface px-6 py-10 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-md bg-subtle text-dim">
              <FileTextIcon size={20} />
            </div>
            <p className="mt-3 text-sm font-medium text-ink">
              No sessions remain in this project.
            </p>
            <p className="mt-1 text-xs text-dim">
              Return to the project list to browse other directories.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
