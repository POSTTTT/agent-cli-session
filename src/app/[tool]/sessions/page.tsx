import { notFound } from "next/navigation";
import { getAgent } from "@/lib/agents";
import { openbotSessions } from "@/lib/openbot";
import { recentSessions } from "@/lib/recent";
import { SessionsList } from "@/components/SessionsList";

export const dynamic = "force-dynamic";

export default async function AgentSessionsPage({
  params,
}: {
  params: Promise<{ tool: string }>;
}) {
  const { tool } = await params;
  const agent = getAgent(tool);
  if (!agent) notFound();

  const sessions = await (tool === "openbot"
    ? openbotSessions()
    : recentSessions(agent.store));
  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-ink">
        {agent.label} sessions
      </h1>
      <p className="mt-1 text-sm text-muted">
        {sessions.length} session{sessions.length === 1 ? "" : "s"}
      </p>
      <SessionsList
        sessions={sessions}
        basePath={`/${agent.key}/p`}
        projectBasePath={`/${agent.key}/p`}
        deletePrefix={`agent-session:${agent.key}:`}
        kind={agent.key}
      />
    </div>
  );
}
