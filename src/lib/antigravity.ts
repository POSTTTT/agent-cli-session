import path from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import { ANTIGRAVITY_DIR, OPENBOT_DIR, encodeId, decodeId } from "./paths.ts";
import {
  aliasSidecar,
  firstUserPrompt,
  jsonLines,
  projectsFrom,
  removeInside,
  safeReaddir,
  safeStat,
  scanFile,
} from "./agentstore.ts";
import type {
  AgentStore,
  GlobalStats,
  ProjectSummary,
  SearchHit,
  SessionSummary,
} from "./agentstore.ts";
import type { AgentEntry } from "./transcript.ts";

// ---------------------------------------------------------------------------
// Antigravity CLI (agy) spreads one conversation over several places:
//   brain/<uuid>/.system_generated/logs/transcript_full.jsonl — the steps
//   conversation_summaries.db — title and workspace, plus a full-text index
//   conversations/<uuid>.db   — protobuf state agy resumes from
// The transcript has everything we show except the title and workspace.
// OpenBot can run agents on Antigravity too; that folder has the same layout.
// ---------------------------------------------------------------------------

type Summary = { title: string | null; cwd: string };

type AntigravitySession = {
  uuid: string;
  file: string;
  title: string | null;
  cwd: string;
  bytes: number;
  mtime: number;
  birth: number;
};

function workspacePath(uris: string): string {
  try {
    const uri = JSON.parse(uris)[0];
    return uri.startsWith("file:") ? fileURLToPath(uri) : uri;
  } catch {
    return "(unknown)";
  }
}

async function readLog(file: string) {
  const entries: AgentEntry[] = [];
  let model: string | null = null;
  let input = 0;
  let output = 0;
  for await (const o of jsonLines(file)) {
    const text = typeof o?.content === "string" ? o.content : "";
    const base = { timestamp: o?.created_at, raw: o };
    if (o?.type === "USER_INPUT") {
      const request = /<USER_REQUEST>\n?([\s\S]*?)\n?<\/USER_REQUEST>/.exec(text);
      entries.push({ ...base, kind: "user", text: request ? request[1].trim() : text });
    } else if (o?.type === "PLANNER_RESPONSE") {
      model = o.model ?? model;
      input = Math.max(input, (o.input_tokens ?? 0) + (o.cache_read_tokens ?? 0));
      output += o.output_tokens ?? 0;
      if (o.thinking?.trim()) entries.push({ ...base, kind: "reasoning", text: o.thinking });
      if (text) entries.push({ ...base, kind: "agent", text });
      // Outputs carry no call id, but call i always reports as step + 1 + i.
      (o.tool_calls ?? []).forEach((call: any, i: number) =>
        entries.push({
          ...base,
          kind: "tool_call",
          toolName: call.name,
          callId: String(o.step_index + 1 + i),
          text: JSON.stringify(call.args ?? {}, null, 2),
          raw: call,
        }),
      );
    } else if (o?.type === "GENERIC") {
      entries.push({ ...base, kind: "tool_output", callId: String(o.step_index), text });
    } else {
      entries.push({ ...base, kind: "meta", text });
    }
  }
  return { entries, model, input, output };
}

function createStore(root: string): AgentStore {
  const BRAIN_DIR = path.join(root, "brain");
  const SUMMARIES_DB = path.join(root, "conversation_summaries.db");
  const CONVERSATIONS_DIR = path.join(root, "conversations");
  const ANNOTATIONS_DIR = path.join(root, "annotations");

  const aliases = aliasSidecar(path.join(root, "_aliases.json"));

  function transcriptFile(uuid: string): string {
    return path.join(
      BRAIN_DIR,
      uuid,
      ".system_generated",
      "logs",
      "transcript_full.jsonl",
    );
  }

  function loadSummaries(): Map<string, Summary> {
    const out = new Map<string, Summary>();
    let db: DatabaseSync;
    try {
      db = new DatabaseSync(SUMMARIES_DB, { readOnly: true });
    } catch {
      return out;
    }
    try {
      const rows = db
        .prepare("select conversation_id, title, workspace_uris from conversation_summaries")
        .all() as unknown as {
        conversation_id: string;
        title: string | null;
        workspace_uris: string;
      }[];
      for (const r of rows)
        out.set(r.conversation_id, {
          title: r.title?.trim() || null,
          cwd: workspacePath(r.workspace_uris),
        });
    } catch {
      // a schema we don't know: sessions still list, without title or workspace
    } finally {
      db.close();
    }
    return out;
  }

  async function walkSessions(): Promise<AntigravitySession[]> {
    const summaries = loadSummaries();
    const out: AntigravitySession[] = [];
    for (const uuid of await safeReaddir(BRAIN_DIR)) {
      const file = transcriptFile(uuid);
      const stat = await safeStat(file);
      if (!stat) continue; // opened but never prompted
      const summary = summaries.get(uuid);
      out.push({
        uuid,
        file,
        title: summary?.title ?? null,
        cwd: summary?.cwd ?? "(unknown)",
        bytes: stat.size,
        mtime: stat.mtimeMs,
        birth: stat.birthtimeMs,
      });
    }
    return out;
  }

  /** Drop the conversation from agy's picker and its full-text index. */
  async function forget(uuid: string) {
    if (!(await safeStat(SUMMARIES_DB))) return;
    const db = new DatabaseSync(SUMMARIES_DB);
    try {
      db.exec("pragma busy_timeout = 5000");
      const tables = db
        .prepare(
          "select name from sqlite_master where name in ('conversation_summaries', 'conversations_fts')",
        )
        .all();
      for (const { name } of tables)
        db.prepare(`delete from ${name} where conversation_id = ?`).run(uuid);
    } finally {
      db.close();
    }
  }

  async function remove(uuid: string) {
    await removeInside(BRAIN_DIR, path.join(BRAIN_DIR, uuid));
    for (const ext of [".db", ".db-wal", ".db-shm"])
      await removeInside(CONVERSATIONS_DIR, path.join(CONVERSATIONS_DIR, uuid + ext));
    await removeInside(ANNOTATIONS_DIR, path.join(ANNOTATIONS_DIR, `${uuid}.pbtxt`));
    await forget(uuid);
    await aliases.remove(encodeId(uuid));
  }

  return {
    async listProjects(): Promise<ProjectSummary[]> {
      const sessions = await walkSessions();
      return projectsFrom(
        sessions.map((s) => ({ ...s, projectId: encodeId(s.cwd), projectPath: s.cwd })),
      );
    },

    async listSessions(projectId: string): Promise<SessionSummary[]> {
      const cwd = decodeId(projectId);
      const [sessions, alias] = await Promise.all([walkSessions(), aliases.load()]);
      const out: SessionSummary[] = [];
      for (const s of sessions) {
        if (s.cwd !== cwd) continue;
        const log = await readLog(s.file);
        const sessionId = encodeId(s.uuid);
        out.push({
          projectId,
          sessionId,
          file: s.file,
          bytes: s.bytes,
          mtime: s.mtime,
          firstUserPrompt: firstUserPrompt(log.entries),
          aiTitle: s.title,
          customTitle: null,
          messageCount: log.entries.filter((e) => e.kind === "user" || e.kind === "agent").length,
          model: log.model,
          gitBranch: null,
          cwd: s.cwd,
          inputTokens: log.input,
          outputTokens: log.output,
          alias: alias[sessionId] ?? null,
        });
      }
      out.sort((a, b) => b.mtime - a.mtime);
      return out;
    },

    async resolveProjectPath(projectId: string): Promise<string> {
      return decodeId(projectId);
    },

    async readTranscript(sessionId: string): Promise<AgentEntry[]> {
      return (await readLog(transcriptFile(decodeId(sessionId)))).entries;
    },

    async getTitles(sessionId: string) {
      return {
        alias: (await aliases.load())[sessionId] ?? null,
        aiTitle: loadSummaries().get(decodeId(sessionId))?.title ?? null,
      };
    },

    async search(query: string, limit = 100): Promise<SearchHit[]> {
      const q = query.toLowerCase();
      if (!q) return [];
      const results: SearchHit[] = [];
      for (const s of await walkSessions()) {
        const hit = await scanFile(s.file, q);
        if (!hit) continue;
        results.push({
          projectId: encodeId(s.cwd),
          sessionId: encodeId(s.uuid),
          snippet: hit,
          mtime: s.mtime,
        });
        if (results.length >= limit) break;
      }
      results.sort((a, b) => b.mtime - a.mtime);
      return results;
    },

    async stats(): Promise<GlobalStats> {
      const sessions = await walkSessions();
      let totalInputTokens = 0;
      let totalOutputTokens = 0;
      for (const s of sessions) {
        const log = await readLog(s.file);
        totalInputTokens += log.input;
        totalOutputTokens += log.output;
      }
      return {
        projects: new Set(sessions.map((s) => s.cwd)).size,
        sessions: sessions.length,
        totalBytes: sessions.reduce((a, s) => a + s.bytes, 0),
        totalInputTokens,
        totalOutputTokens,
      };
    },

    async rename(sessionId: string, name: string) {
      await aliases.set(sessionId, name);
    },

    async deleteSession(sessionId: string) {
      await remove(decodeId(sessionId));
    },

    async deleteProject(projectId: string) {
      const cwd = decodeId(projectId);
      for (const s of await walkSessions()) if (s.cwd === cwd) await remove(s.uuid);
    },
  };
}

export const antigravityStore = createStore(ANTIGRAVITY_DIR);
export const openbotStore = createStore(OPENBOT_DIR);
