// node src/lib/openbot.test.mjs   (node >= 22.6, native TS type stripping)
// OpenBot runs its agents on several CLIs, each logging to its own store. Puts
// sessions in two of them, then checks they come back as one sortable list.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const home = fs.mkdtempSync(path.join(os.tmpdir(), "openbot-test-"));
process.env.HOME = process.env.USERPROFILE = home;
for (const key of Object.keys(process.env))
  if (/^(CLAUDE|CODEX|GEMINI|CURSOR|GROK|MUSE|OPENCODE|XDG)_/.test(key)) delete process.env[key];

const { encodeProjectId } = await import("./paths.ts");

const jsonl = (file, records) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, records.map((r) => JSON.stringify(r)).join("\n") + "\n");
};
const claudeSession = (cwd, text) =>
  jsonl(path.join(home, ".claude/projects", encodeProjectId(cwd), "c1.jsonl"), [
    { type: "user", cwd, message: { role: "user", content: text } },
    { type: "assistant", cwd, message: { role: "assistant", model: "claude-haiku-5-5", content: [] } },
  ]);

claudeSession(path.join(home, "OpenBot/Agents/agent-1"), "hi from openbot");
claudeSession(path.join(home, "code/app"), "not openbot's");
jsonl(
  path.join(home, ".gemini/antigravity-acp/brain/o1/.system_generated/logs/transcript_full.jsonl"),
  [
    { step_index: 0, type: "USER_INPUT", content: "hi" },
    { step_index: 1, type: "PLANNER_RESPONSE", model: "gemini-4-neon", content: "hello" },
  ],
);

const { openbotSessions } = await import("./openbot.ts");
const { sortSessions } = await import("./recent.ts");

const sessions = await openbotSessions();
assert.deepEqual(
  sessions.map((s) => [s.route.provider, s.model, s.route.basePath]).sort(),
  [
    ["Antigravity", "gemini-4-neon", "/openbot/p"],
    ["Claude", "claude-haiku-5-5", "/p"],
  ],
);

const row = (id, model, provider) => ({ id, model, route: provider && { provider } });
const rows = [row(1, null, "Codex"), row(2, "b", "Claude"), row(3, "a", "Codex"), row(4, "b", "Antigravity")];
const order = (key) => sortSessions(rows, key).map((r) => r.id);
assert.deepEqual(order("newest"), [1, 2, 3, 4]);
// Ties keep their newest-first order, and sessions with no model go last.
assert.deepEqual(order("model"), [3, 2, 4, 1]);
assert.deepEqual(order("provider"), [4, 2, 1, 3]);

fs.rmSync(home, { recursive: true, force: true });
console.log("openbot: ok");
