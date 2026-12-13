import {
  readGeminiTranscript,
  resolveGeminiProjectPath,
  getGeminiAlias,
} from "@/lib/gemini";
import type { AgentEntry } from "@/lib/transcript";
import { AgentTranscriptView } from "@/components/AgentTranscriptView";
import { SessionDetailHeader } from "@/components/SessionDetailHeader";

export const dynamic = "force-dynamic";

export default async function GeminiSessionPage({
  params,
}: {
  params: Promise<{ projectId: string; sessionId: string }>;
}) {
  const { projectId, sessionId } = await params;
  const decoded = decodeURIComponent(projectId);
  const [entries, alias, realPath] = await Promise.all([
    readGeminiTranscript(sessionId),
    getGeminiAlias(sessionId),
    resolveGeminiProjectPath(decoded),
  ]);
  const firstUserPrompt = findFirstUserPrompt(entries);

  return (
    <div>
      <SessionDetailHeader
        backHref={`/gemini/p/${encodeURIComponent(decoded)}`}
        realPath={realPath}
        projectId={decoded}
        sessionId={sessionId}
        alias={alias}
        aiTitle={null}
        firstUserPrompt={firstUserPrompt}
        basePath="/gemini/p"
        kind="gemini"
        entryCount={entries.length}
      />
      <AgentTranscriptView entries={entries} agentLabel="Gemini" />
    </div>
  );
}

function findFirstUserPrompt(entries: AgentEntry[]): string | null {
  for (const e of entries) {
    if (e.kind === "user" && e.text) {
      const t = e.text.trim();
      if (t && !t.startsWith("<")) return t.slice(0, 200);
    }
  }
  return null;
}
