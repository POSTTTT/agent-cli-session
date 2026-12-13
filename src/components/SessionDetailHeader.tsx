import Link from "next/link";
import { SessionTitle } from "./SessionTitle";
import { CopyTextButton } from "./CopyTextButton";
import { ArrowLeftIcon } from "./Icons";

export function SessionDetailHeader({
  backHref,
  realPath,
  projectId,
  sessionId,
  displayId,
  alias,
  aiTitle,
  customTitle,
  firstUserPrompt,
  basePath,
  kind,
  entryCount,
}: {
  backHref: string;
  realPath: string;
  projectId: string;
  sessionId: string;
  displayId?: string;
  alias: string | null;
  aiTitle?: string | null;
  customTitle?: string | null;
  firstUserPrompt: string | null;
  basePath: string;
  kind: string;
  entryCount: number;
}) {
  const idToShow = displayId ?? sessionId;
  return (
    <div className="space-y-2.5">
      <Link
        href={backHref}
        className="inline-flex min-h-[36px] max-w-full items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-accent"
      >
        <ArrowLeftIcon size={15} />
        <span className="truncate font-mono text-xs sm:text-sm">{realPath}</span>
      </Link>

      <div className="rounded-md border border-line bg-surface p-4">
        <SessionTitle
          projectId={projectId}
          sessionId={sessionId}
          alias={alias}
          aiTitle={aiTitle ?? null}
          customTitle={customTitle ?? null}
          firstUserPrompt={firstUserPrompt}
          basePath={basePath}
          kind={kind}
        />
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5">
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs">
            <code className="truncate font-mono text-dim">{idToShow}</code>
            <span className="font-mono text-muted tabular-nums">
              {entryCount} entries
            </span>
          </div>
          <CopyTextButton text={idToShow} label="Copy ID" />
        </div>
      </div>
    </div>
  );
}
