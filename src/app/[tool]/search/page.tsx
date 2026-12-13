import { notFound } from "next/navigation";
import { getAgent } from "@/lib/agents";
import { SearchView } from "@/components/SearchView";

export const dynamic = "force-dynamic";

export default async function AgentSearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ tool: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { tool } = await params;
  const agent = getAgent(tool);
  if (!agent) notFound();

  const { q = "" } = await searchParams;
  const results = q ? await agent.store.search(q, 100) : [];
  const pathMap = new Map<string, string>();
  await Promise.all(
    [...new Set(results.map((r) => r.projectId))].map(async (pid) => {
      pathMap.set(pid, await agent.store.resolveProjectPath(pid));
    }),
  );

  return (
    <SearchView
      title={`Search ${agent.label}`}
      action={`/${agent.key}/search`}
      dataSourceLabel={agent.dataPath}
      descriptionDetail="prompts, model replies, reasoning, tool calls and outputs, file paths, and stored transcript lines."
      placeholder={`Search ${agent.label} session contents...`}
      query={q}
      results={results.map((r) => ({
        projectId: r.projectId,
        sessionId: r.sessionId,
        mtime: r.mtime,
        snippet: r.snippet,
        projectPath: pathMap.get(r.projectId) ?? r.projectId,
        href: `/${agent.key}/p/${encodeURIComponent(r.projectId)}/s/${r.sessionId}`,
      }))}
    />
  );
}
