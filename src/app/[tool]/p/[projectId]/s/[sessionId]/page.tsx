import { notFound } from "next/navigation";
import { getAgent } from "@/lib/agents";
import { firstUserPrompt } from "@/lib/agentstore";
import { AgentTranscriptView } from "@/components/AgentTranscriptView";
import { SessionDetailHeader } from "@/components/SessionDetailHeader";

export const dynamic = "force-dynamic";

export default async function AgentSessionPage({
  params,
}: {
  params: Promise<{ tool: string; projectId: string; sessionId: string }>;
}) {
  const { tool, projectId, sessionId } = await params;
  const agent = getAgent(tool);
  if (!agent) notFound();

  const decoded = decodeURIComponent(projectId);
  const [entries, titles, realPath] = await Promise.all([
    agent.store.readTranscript(sessionId),
    agent.store.getTitles(sessionId),
    agent.store.resolveProjectPath(decoded),
  ]);

  return (
    <div>
      <SessionDetailHeader
        backHref={`/${agent.key}/p/${encodeURIComponent(decoded)}`}
        realPath={realPath}
        projectId={decoded}
        sessionId={sessionId}
        alias={titles.alias}
        aiTitle={titles.aiTitle}
        firstUserPrompt={firstUserPrompt(entries)}
        basePath={`/${agent.key}/p`}
        kind={agent.key}
        entryCount={entries.length}
      />
      <AgentTranscriptView entries={entries} agentLabel={agent.label} />
    </div>
  );
}
