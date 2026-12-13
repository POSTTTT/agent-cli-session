import { listSessions, resolveProjectPath } from "@/lib/sessions";
import { ProjectDetailView } from "@/components/ProjectDetailView";

export const dynamic = "force-dynamic";

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const decoded = decodeURIComponent(projectId);
  const [sessions, realPath] = await Promise.all([
    listSessions(decoded),
    resolveProjectPath(decoded),
  ]);

  return (
    <ProjectDetailView
      backHref="/"
      backLabel="All Claude projects"
      realPath={realPath}
      subtitleId={decoded}
      basePath="/p"
      kind="claude"
      projectId={decoded}
      sessions={sessions.map((s) => ({
        sessionId: s.sessionId,
        alias: s.alias,
        aiTitle: s.aiTitle,
        customTitle: s.customTitle,
        firstUserPrompt: s.firstUserPrompt,
        mtime: s.mtime,
        messageCount: s.messageCount,
        bytes: s.bytes,
        model: s.model,
        gitBranch: s.gitBranch,
        inputTokens: s.inputTokens,
        outputTokens: s.outputTokens,
        subLabel: s.sessionId,
        deleteTarget: `session:${decoded}:${s.sessionId}`,
        deleteConfirm: "Permanently delete this session? This cannot be undone.",
      }))}
    />
  );
}
