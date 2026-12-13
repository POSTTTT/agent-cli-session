import {
  readOpencodeTranscript,
  resolveOpencodeProjectPath,
  getOpencodeTitle,
} from "@/lib/opencode";
import type { AgentEntry } from "@/lib/transcript";
import { AgentTranscriptView } from "@/components/AgentTranscriptView";
import { SessionDetailHeader } from "@/components/SessionDetailHeader";

export const dynamic = "force-dynamic";

export default async function OpencodeSessionPage({
  params,
}: {
  params: Promise<{ projectId: string; sessionId: string }>;
}) {
  const { projectId, sessionId } = await params;
  const decoded = decodeURIComponent(projectId);
  const [entries, title, realPath] = await Promise.all([
    readOpencodeTranscript(sessionId),
    getOpencodeTitle(sessionId),
    resolveOpencodeProjectPath(decoded),
  ]);
  const firstUserPrompt = findFirstUserPrompt(entries);

  return (
    <div>
      <SessionDetailHeader
        backHref={`/opencode/p/${encodeURIComponent(decoded)}`}
        realPath={realPath}
        projectId={decoded}
        sessionId={sessionId}
        alias={null}
        aiTitle={title}
        firstUserPrompt={firstUserPrompt}
        basePath="/opencode/p"
        kind="opencode"
        entryCount={entries.length}
      />
      <AgentTranscriptView entries={entries} agentLabel="Opencode" />
    </div>
  );
}

function findFirstUserPrompt(entries: AgentEntry[]): string | null {
  for (const e of entries) {
    if (e.kind === "user" && e.text) {
      const t = e.text.trim();
      if (t) return t.slice(0, 200);
    }
  }
  return null;
}
