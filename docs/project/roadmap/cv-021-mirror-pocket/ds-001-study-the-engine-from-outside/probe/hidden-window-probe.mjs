// CV-021.DS-001, question 3: does a turn settle while the window is hidden?
//
// Read-only. Prints three timelines for the turns of one subject in the test home: when Pi
// wrote its last answer (Pi's own session file, independent of the window), the turn journal's
// phase and last update (advanced only by the window's JavaScript), and the last assistant message
// in the Mirror conversation (the end of settlement). If the last two stay behind the first while
// the window is hidden, the window was suspended.
//
//   node hidden-window-probe.mjs "<test home path>" [subject]
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

const appData = join(homedir(), "Library/Application Support/ai.mirrormind.nautilus.dev");
const home = process.argv[2];
const subject = process.argv[3] ?? "my-mirror";
if (!home) throw new Error("Name the test home's path.");

const homeId = JSON.parse(readFileSync(join(home, ".mirror-desktop/home.json"), "utf8")).homeId;
const state = join(appData, "homes", homeId);

const short = (text) => String(text ?? "").replace(/\s+/g, " ").slice(0, 40);

// Every answer Pi wrote, from Pi's own session files: Pi writes them whatever the window does.
function piAnswers() {
  const dir = join(state, "pi-sessions");
  if (!existsSync(dir)) return [];
  const answers = [];
  for (const name of readdirSync(dir).filter((entry) => entry.includes(`_nautilus-${subject}-g`) && entry.endsWith(".jsonl"))) {
    for (const line of readFileSync(join(dir, name), "utf8").split("\n")) {
      try {
        const entry = JSON.parse(line);
        if (entry.type !== "message" || entry.message?.role !== "assistant") continue;
        const text = (entry.message.content ?? []).filter((part) => part.type === "text").map((part) => part.text).join(" ");
        if (text.trim()) answers.push({ at: entry.timestamp, text: short(text) });
      } catch { /* a line being written */ }
    }
  }
  return answers.sort((a, b) => a.at.localeCompare(b.at));
}

// The journal is advanced only by the window's JavaScript: its last update is when settlement moved.
function journal() {
  const path = join(state, "turn-journal", `${subject}.json`);
  if (!existsSync(path)) return [];
  return JSON.parse(readFileSync(path, "utf8")).records.map((record) => ({
    runId: record.authority.runId,
    phase: record.phase,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  }));
}

// The end of settlement: the answer delivered to the Mirror conversation of the test home.
function mirrorAnswers() {
  const db = new DatabaseSync(join(home, "memory.db"), { readOnly: true });
  try {
    return db.prepare("select created_at, content from messages where role = 'assistant' order by created_at")
      .all()
      .map((row) => ({ at: row.created_at, text: short(row.content) }));
  } finally {
    db.close();
  }
}

console.log(JSON.stringify({
  now: new Date().toISOString(),
  piAnswers: piAnswers(),
  turnJournal: journal(),
  mirrorAnswers: mirrorAnswers(),
}, null, 2));
