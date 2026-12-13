import {
  listOpencodeSessions,
  resolveOpencodeProjectPath,
} from "@/lib/opencode";
import { ProjectDetailView } from "@/components/ProjectDetailView";

export const dynamic = "force-dynamic";

export default async function OpencodeProjectPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const decoded = decodeURIComponent(projectId);
  const [sessions, realPath] = await Promise.all([
    listOpencodeSessions(decoded),
    resolveOpencodeProjectPath(decoded),
  ]);

  return (
    <ProjectDetailView
      backHref="/opencode"
      backLabel="All Opencode projects"
      realPath={realPath}
      basePath="/opencode/p"
      kind="opencode"
      projectId={decoded}
      sessions={sessions.map((s) => ({
        sessionId: s.sessionId,
        alias: null,
        aiTitle: s.aiTitle,
        firstUserPrompt: s.firstUserPrompt,
        mtime: s.mtime,
        messageCount: s.messageCount,
        bytes: s.bytes,
        model: s.model,
        inputTokens: s.inputTokens,
        outputTokens: s.outputTokens,
        subLabel: s.sessionId,
        deleteTarget: `opencode-session:${decoded}:${s.sessionId}`,
        deleteConfirm:
          "Permanently delete this Opencode session from the database? This cannot be undone.",
      }))}
    />
  );
}
