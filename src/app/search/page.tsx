import { searchSessions, resolveProjectPath } from "@/lib/sessions";
import { SearchView } from "@/components/SearchView";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const results = q ? await searchSessions(q, 100) : [];
  const pathMap = new Map<string, string>();
  await Promise.all(
    [...new Set(results.map((r) => r.projectId))].map(async (pid) => {
      pathMap.set(pid, await resolveProjectPath(pid));
    }),
  );

  return (
    <SearchView
      title="Search Claude"
      action="/search"
      dataSourceLabel="~/.claude/projects/*.jsonl"
      descriptionDetail="prompt text, assistant replies, tool names, file paths, error messages, session UUIDs, git branches, and raw transcript lines."
      placeholder="Search Claude session contents..."
      query={q}
      results={results.map((r) => ({
        projectId: r.projectId,
        sessionId: r.sessionId,
        mtime: r.mtime,
        snippet: r.snippet,
        projectPath: pathMap.get(r.projectId) ?? r.projectId,
        href: `/p/${encodeURIComponent(r.projectId)}/s/${r.sessionId}`,
        showSessionId: true,
      }))}
    />
  );
}
