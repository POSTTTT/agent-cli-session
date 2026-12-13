import { searchGeminiSessions, resolveGeminiProjectPath } from "@/lib/gemini";
import { SearchView } from "@/components/SearchView";

export const dynamic = "force-dynamic";

export default async function GeminiSearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const results = q ? await searchGeminiSessions(q, 100) : [];
  const pathMap = new Map<string, string>();
  await Promise.all(
    [...new Set(results.map((r) => r.projectId))].map(async (pid) => {
      pathMap.set(pid, await resolveGeminiProjectPath(pid));
    }),
  );

  return (
    <SearchView
      title="Search Gemini"
      action="/gemini/search"
      dataSourceLabel="~/.gemini/tmp/*.jsonl"
      descriptionDetail="prompt text, model replies, reasoning, tool calls, file paths, and raw transcript lines."
      placeholder="Search Gemini session contents..."
      query={q}
      results={results.map((r) => ({
        projectId: r.projectId,
        sessionId: r.sessionId,
        mtime: r.mtime,
        snippet: r.snippet,
        projectPath: pathMap.get(r.projectId) ?? r.projectId,
        href: `/gemini/p/${encodeURIComponent(r.projectId)}/s/${r.sessionId}`,
      }))}
    />
  );
}
