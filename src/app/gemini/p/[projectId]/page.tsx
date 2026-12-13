import { listGeminiSessions, resolveGeminiProjectPath } from "@/lib/gemini";
import { ProjectDetailView } from "@/components/ProjectDetailView";

export const dynamic = "force-dynamic";

export default async function GeminiProjectPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const decoded = decodeURIComponent(projectId);
  const [sessions, realPath] = await Promise.all([
    listGeminiSessions(decoded),
    resolveGeminiProjectPath(decoded),
  ]);

  return (
    <ProjectDetailView
      backHref="/gemini"
      backLabel="All Gemini projects"
      realPath={realPath}
      basePath="/gemini/p"
      kind="gemini"
      projectId={decoded}
      tokenInputLabel="ctx"
      sessions={sessions.map((s) => ({
        sessionId: s.sessionId,
        alias: s.alias,
        aiTitle: null,
        firstUserPrompt: s.firstUserPrompt,
        mtime: s.mtime,
        messageCount: s.messageCount,
        bytes: s.bytes,
        model: s.model,
        inputTokens: s.inputTokens,
        outputTokens: s.outputTokens,
        subLabel: s.aiTitle ?? s.sessionId,
        deleteTarget: `gemini-session:${decoded}:${s.sessionId}`,
        deleteConfirm:
          "Permanently delete this Gemini session? This cannot be undone.",
      }))}
    />
  );
}
