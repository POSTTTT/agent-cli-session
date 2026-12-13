import {
  readCodexTranscript,
  resolveCodexProjectPath,
  getCodexAlias,
  type CodexEntry,
} from "@/lib/codex";
import { AgentTranscriptView } from "@/components/AgentTranscriptView";
import { SessionDetailHeader } from "@/components/SessionDetailHeader";

export const dynamic = "force-dynamic";

export default async function CodexSessionPage({
  params,
}: {
  params: Promise<{ projectId: string; sessionId: string }>;
}) {
  const { projectId, sessionId } = await params;
  const decoded = decodeURIComponent(projectId);
  const [entries, alias] = await Promise.all([
    readCodexTranscript(sessionId),
    getCodexAlias(sessionId),
  ]);
  const realPath = resolveCodexProjectPath(decoded);
  const firstUserPrompt = findFirstUserPrompt(entries);
  const uuid = findUuid(entries);

  return (
    <div>
      <SessionDetailHeader
        backHref={`/codex/p/${encodeURIComponent(decoded)}`}
        realPath={realPath}
        projectId={decoded}
        sessionId={sessionId}
        displayId={uuid ?? sessionId}
        alias={alias}
        aiTitle={null}
        firstUserPrompt={firstUserPrompt}
        basePath="/codex/p"
        kind="codex"
        entryCount={entries.length}
      />
      <AgentTranscriptView entries={entries} agentLabel="Codex" />
    </div>
  );
}

function findFirstUserPrompt(entries: CodexEntry[]): string | null {
  for (const e of entries) {
    if (e.kind === "user" && e.text) {
      const t = e.text.trim();
      if (t && !t.startsWith("<")) return t.slice(0, 200);
    }
  }
  return null;
}

function findUuid(entries: CodexEntry[]): string | null {
  for (const e of entries) {
    if (e.kind === "meta") {
      const raw = e.raw as { payload?: { id?: string } };
      if (raw.payload?.id) return raw.payload.id;
    }
  }
  return null;
}
