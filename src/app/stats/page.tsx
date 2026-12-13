import { computeGlobalStats, listProjects } from "@/lib/sessions";
import { StatsView } from "@/components/StatsView";

export const dynamic = "force-dynamic";

export default async function StatsPage() {
  const [stats, projects] = await Promise.all([
    computeGlobalStats(),
    listProjects(),
  ]);

  return (
    <StatsView
      title="Claude stats"
      stats={stats}
      projects={projects}
      projectBasePath="/p"
    />
  );
}
