import { computeGeminiStats, listGeminiProjects } from "@/lib/gemini";
import { StatsView } from "@/components/StatsView";

export const dynamic = "force-dynamic";

export default async function GeminiStatsPage() {
  const [stats, projects] = await Promise.all([
    computeGeminiStats(),
    listGeminiProjects(),
  ]);

  return (
    <StatsView
      title="Gemini stats"
      inputLabel="Context tokens"
      stats={stats}
      projects={projects}
      projectBasePath="/gemini/p"
    />
  );
}
