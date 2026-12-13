import { notFound } from "next/navigation";
import { getAgent } from "@/lib/agents";
import { ProjectDetailView } from "@/components/ProjectDetailView";

export const dynamic = "force-dynamic";

export default async function AgentProjectPage({
  params,
}: {
  params: Promise<{ tool: string; projectId: string }>;
}) {
  const { tool, projectId } = await params;
  const agent = getAgent(tool);
  if (!agent) notFound();

  const decoded = decodeURIComponent(projectId);
  const [sessions, realPath] = await Promise.all([
    agent.store.listSessions(decoded),
    agent.store.resolveProjectPath(decoded),
  ]);

  return (
    <ProjectDetailView
      backHref={`/${agent.key}`}
      backLabel={`All ${agent.label} projects`}
      realPath={realPath}
      basePath={`/${agent.key}/p`}
      kind={agent.key}
      projectId={decoded}
      sessions={sessions.map((s) => ({
        sessionId: s.sessionId,
        alias: s.alias,
        aiTitle: s.aiTitle,
        firstUserPrompt: s.firstUserPrompt,
        mtime: s.mtime,
        messageCount: s.messageCount,
        bytes: s.bytes,
        model: s.model,
        gitBranch: s.gitBranch,
        inputTokens: s.inputTokens,
        outputTokens: s.outputTokens,
        subLabel: s.file,
        deleteTarget: `agent-session:${agent.key}:${decoded}:${s.sessionId}`,
        deleteConfirm: `Permanently delete this ${agent.label} session from disk? This cannot be undone.`,
      }))}
    />
  );
}
