import {
  searchOpencodeSessions,
  resolveOpencodeProjectPath,
} from "@/lib/opencode";
import { SearchView } from "@/components/SearchView";

export const dynamic = "force-dynamic";

export default async function OpencodeSearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const results = q ? await searchOpencodeSessions(q, 100) : [];
  const pathMap = new Map<string, string>();
  await Promise.all(
    [...new Set(results.map((r) => r.projectId))].map(async (pid) => {
      pathMap.set(pid, await resolveOpencodeProjectPath(pid));
    }),
  );

  return (
    <SearchView
      title="Search Opencode"
      action="/opencode/search"
      dataSourceLabel="~/.local/share/opencode/opencode.db"
      descriptionDetail="prompts, model replies, reasoning, tool calls and outputs, file paths, and stored message parts."
      placeholder="Search Opencode session contents..."
      query={q}
      results={results.map((r) => ({
        projectId: r.projectId,
        sessionId: r.sessionId,
        mtime: r.mtime,
        snippet: r.snippet,
        projectPath: pathMap.get(r.projectId) ?? r.projectId,
        href: `/opencode/p/${encodeURIComponent(r.projectId)}/s/${r.sessionId}`,
      }))}
    />
  );
}
