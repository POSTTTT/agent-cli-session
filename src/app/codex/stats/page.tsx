import { computeCodexStats, listCodexProjects } from "@/lib/codex";
import { StatsView } from "@/components/StatsView";

export const dynamic = "force-dynamic";

export default async function CodexStatsPage() {
  const [stats, projects] = await Promise.all([
    computeCodexStats(),
    listCodexProjects(),
  ]);

  return (
    <StatsView
      title="Codex stats"
      stats={stats}
      projects={projects}
      projectBasePath="/codex/p"
    />
  );
}
