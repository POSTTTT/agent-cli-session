import { computeOpencodeStats, listOpencodeProjects } from "@/lib/opencode";
import { StatsView } from "@/components/StatsView";

export const dynamic = "force-dynamic";

export default async function OpencodeStatsPage() {
  const [stats, projects] = await Promise.all([
    computeOpencodeStats(),
    listOpencodeProjects(),
  ]);

  return (
    <StatsView
      title="Opencode stats"
      stats={stats}
      projects={projects}
      projectBasePath="/opencode/p"
    />
  );
}
