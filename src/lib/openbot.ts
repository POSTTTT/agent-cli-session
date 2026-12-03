import os from "node:os";
import path from "node:path";
import { AGENTS } from "./agents.ts";
import { listCodexProjects, listCodexSessions } from "./codex.ts";
import { listGeminiProjects, listGeminiSessions } from "./gemini.ts";
import { listOpencodeProjects, listOpencodeSessions } from "./opencode.ts";
import { listProjects, listSessions } from "./sessions.ts";
import { recentSessions } from "./recent.ts";
import type { RecentSession, SessionRoute, SessionSource } from "./recent.ts";

// ---------------------------------------------------------------------------
// OpenBot runs each agent on a CLI of the user's choice, and that CLI logs to
// its own store. What ties the sessions together is the working directory:
// every OpenBot agent gets a folder under ~/OpenBot/Agents.
// ---------------------------------------------------------------------------

const AGENTS_DIR = path.join(os.homedir(), "OpenBot", "Agents") + path.sep;

const SOURCES: (SessionRoute & { source: SessionSource })[] = [
  {
    provider: "Claude",
    basePath: "/p",
    deletePrefix: "session:",
    kind: "claude",
    source: { listProjects, listSessions },
  },
  {
    provider: "Codex",
    basePath: "/codex/p",
    deletePrefix: "codex-session:",
    kind: "codex",
    source: { listProjects: listCodexProjects, listSessions: listCodexSessions },
  },
  {
    provider: "Gemini",
    basePath: "/gemini/p",
    deletePrefix: "gemini-session:",
    kind: "gemini",
    source: { listProjects: listGeminiProjects, listSessions: listGeminiSessions },
  },
  {
    provider: "Opencode",
    basePath: "/opencode/p",
    deletePrefix: "opencode-session:",
    kind: "opencode",
    source: { listProjects: listOpencodeProjects, listSessions: listOpencodeSessions },
  },
  ...Object.values(AGENTS).map((a) => ({
    provider: a.key === "openbot" ? "Antigravity" : a.label,
    basePath: `/${a.key}/p`,
    deletePrefix: `agent-session:${a.key}:`,
    kind: a.key,
    source: a.store,
  })),
];

export async function openbotSessions(): Promise<RecentSession[]> {
  const all: RecentSession[] = [];
  for (const { source, ...route } of SOURCES) {
    const sessions = await recentSessions({
      listProjects: async () =>
        (await source.listProjects()).filter(
          (p) => route.kind === "openbot" || p.decodedPath.startsWith(AGENTS_DIR),
        ),
      listSessions: (id) => source.listSessions(id),
    });
    for (const s of sessions) all.push({ ...s, route });
  }
  return all.sort((a, b) => b.mtime - a.mtime);
}
