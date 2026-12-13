import { searchCodexSessions, resolveCodexProjectPath } from "@/lib/codex";
import { SearchView } from "@/components/SearchView";

export const dynamic = "force-dynamic";

export default async function CodexSearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const results = q ? await searchCodexSessions(q, 100) : [];

  return (
    <SearchView
      title="Search Codex"
      action="/codex/search"
      dataSourceLabel="~/.codex/sessions/*.jsonl"
      descriptionDetail="prompt text, agent replies, tool calls, file paths, command output, session IDs, and raw transcript lines."
      placeholder="Search Codex session contents..."
      query={q}
      results={results.map((r) => ({
        projectId: r.projectId,
        sessionId: r.sessionId,
        mtime: r.mtime,
        snippet: r.snippet,
        projectPath: resolveCodexProjectPath(r.projectId),
        href: `/codex/p/${encodeURIComponent(r.projectId)}/s/${r.sessionId}`,
      }))}
    />
  );
}
