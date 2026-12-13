import { notFound } from "next/navigation";
import { getAgent } from "@/lib/agents";
import { StatsView } from "@/components/StatsView";

export const dynamic = "force-dynamic";

export default async function AgentStatsPage({
  params,
}: {
  params: Promise<{ tool: string }>;
}) {
  const { tool } = await params;
  const agent = getAgent(tool);
  if (!agent) notFound();

  const [stats, projects] = await Promise.all([
    agent.store.stats(),
    agent.store.listProjects(),
  ]);

  return (
    <StatsView
      title={`${agent.label} stats`}
      stats={stats}
      projects={projects}
      projectBasePath={`/${agent.key}/p`}
    />
  );
}
