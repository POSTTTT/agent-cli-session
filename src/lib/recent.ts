import type { ProjectSummary, SessionSummary } from "./sessions.ts";

// ---------------------------------------------------------------------------
// The Sessions tab: one flat, newest-first list across every project of a tool,
// so the session you are in right now sits at the top. Each store already
// exposes projects and per-project sessions, so this just flattens them.
// ---------------------------------------------------------------------------

/** Which tab a session belongs to, for a list that mixes several. */
export type SessionRoute = {
  provider: string;
  basePath: string;
  deletePrefix: string;
  kind: string;
};

export type RecentSession = SessionSummary & {
  projectPath: string;
  route?: SessionRoute;
};

export type SessionSort = "newest" | "model" | "provider";

/** Expects newest-first input, which is the order ties keep. */
export function sortSessions<
  T extends { model: string | null; route?: { provider: string } },
>(sessions: T[], sort: SessionSort): T[] {
  if (sort === "newest") return sessions;
  const key = (s: T) => (sort === "model" ? s.model : s.route?.provider) ?? "\uffff";
  return [...sessions].sort((a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0));
}

export type SessionSource = {
  listProjects(): Promise<ProjectSummary[]>;
  listSessions(projectId: string): Promise<SessionSummary[]>;
};

export async function recentSessions(
  source: SessionSource,
  limit = 200,
): Promise<RecentSession[]> {
  const projects = await source.listProjects();
  // One project at a time: a store fans out over its own session files, and
  // fanning out over projects on top of that opens enough streams at once to
  // hit the process's file-descriptor limit (EMFILE) on a busy Claude tree.
  const all: RecentSession[] = [];
  for (const p of projects)
    for (const s of await source.listSessions(p.id))
      all.push({ ...s, projectPath: p.decodedPath });
  return all
    .sort((a, b) => b.mtime - a.mtime)
    .slice(0, limit);
}
