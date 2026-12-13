import { listCodexSessions, resolveCodexProjectPath } from "@/lib/codex";
import { ProjectDetailView } from "@/components/ProjectDetailView";

export const dynamic = "force-dynamic";

export default async function CodexProjectPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const decoded = decodeURIComponent(projectId);
  const sessions = await listCodexSessions(decoded);
  const realPath = resolveCodexProjectPath(decoded);

  return (
    <ProjectDetailView
      backHref="/codex"
      backLabel="All Codex projects"
      realPath={realPath}
      basePath="/codex/p"
      kind="codex"
      projectId={decoded}
      sessions={sessions.map((s) => ({
        sessionId: s.sessionId,
        alias: s.alias,
        aiTitle: s.threadName ?? null,
        firstUserPrompt: s.firstUserPrompt,
        mtime: s.mtime,
        messageCount: s.messageCount,
        bytes: s.bytes,
        model: s.model,
        gitBranch: s.gitBranch,
        inputTokens: s.inputTokens,
        outputTokens: s.outputTokens,
        subLabel: s.aiTitle ?? s.sessionId,
        deleteTarget: `codex-session:${decoded}:${s.sessionId}`,
        deleteConfirm:
          "Permanently delete this Codex session? This cannot be undone.",
      }))}
    />
  );
}
