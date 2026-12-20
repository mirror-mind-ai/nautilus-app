// CV-019.DS-002.TS-2: the pure part of the runner that asks the acceptance questions of Pi. The CLI that spawns
// Pi and writes the table is `manual_questions_run.mjs`; what is here reads text and decides, and has tests.

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const NOT_COVERED = /does(?:n't| not) (?:cover|say|describe|mention|explain)|only covers?|has no page|not covered|no page covers|n[ãa]o cobre|n[ãa]o est[áa] coberto/i;
// An answer that declines says so where it begins; a gap named further in belongs to an answer that answered.
const OPENING = 300;

/** Reads the questions from the acceptance files, as they are written: `**Qn. question**`, `Source:`, `Must say`. */
export function parseQuestions(files) {
  const questions = [];
  for (const { text } of files) {
    let current = null;
    for (const paragraph of text.split(/\n\s*\n/)) {
      const header = paragraph.match(/^\*\*Q(\d+)\.\s+(.+?)\*\*\s*\n([\s\S]*)$/);
      if (header) {
        const [, id, question, rest] = header;
        const at = rest.search(/^Must say/m);
        const source = rest.slice(0, at).replace(/^Source:\s*/, "").replace(/\s+/g, " ").trim();
        const must = rest.slice(at).replace(/\s+/g, " ").trim();
        current = { id: Number(id), question, source, settled: /\bSettled$/.test(must), mustSay: must.replace(/\s*\bSettled$/, "").replace(/^Must say[^:]*:\s*/, "") };
        questions.push(current);
      } else if (current && !paragraph.startsWith("#") && !paragraph.startsWith("[<")) {
        current.mustSay += ` ${paragraph.replace(/\s+/g, " ").trim()}`;
      }
    }
  }
  return questions.sort((a, b) => a.id - b.id);
}

/** The arguments of one question's Pi turn: the app's own flags, in a process that keeps nothing between questions. */
/** Stages the manual as the bundle lays it out: the skill at the root, beside every shipped part that exists. */
export function stageManual(stage, manualRoot) {
  const root = join(stage, "nautilus-manual");
  mkdirSync(root, { recursive: true });
  cpSync(join(manualRoot, "_skill"), root, { recursive: true });
  const pages = [];
  for (const part of ["guide", "reference", "troubleshooting"]) {
    if (!existsSync(join(manualRoot, part))) continue;
    cpSync(join(manualRoot, part), join(root, part), { recursive: true });
    for (const name of readdirSync(join(root, part), { recursive: true }).filter((file) => file.endsWith(".md"))) {
      pages.push({ path: `${part}/${name}`, title: readFileSync(join(root, part, name), "utf8").match(/^# (.+)$/m)?.[1] ?? name });
    }
  }
  return { root, pages };
}

export function piTurnArgs({ piCli, bridge, manualExtension, model, prompt }) {
  return [piCli, "--mode", "json", "--no-session", "--no-approve", "--no-extensions", "--extension", bridge, "--extension", manualExtension, "--model", model, "-p", prompt];
}

/** What a turn did, from the lines Pi wrote: the last answer it gave, and each tool it called. */
export function readTurn(lines) {
  const turn = { answer: "", tools: [], aborted: false };
  for (const line of lines) {
    let event;
    try {
      event = JSON.parse(line);
    } catch {
      continue;
    }
    if (event.type === "tool_execution_start") {
      const { path, command, pattern, query } = event.args ?? {};
      turn.tools.push({ name: event.toolName, target: path ?? command ?? pattern ?? query ?? "" });
    } else if (event.type === "message_end" && event.message?.role === "assistant") {
      const answer = (event.message.content ?? []).filter((block) => block.type === "text").map((block) => block.text).join("");
      if (answer) turn.answer = answer;
    } else if (event.type === "agent_settled") {
      turn.aborted = Boolean(event.aborted);
    }
  }
  return turn;
}

const inside = (dir, target) => target === dir || target.startsWith(`${dir}/`);

// A shell, grep or find that only looks inside the manual's folder reads the manual, not the person's data.
function staysInManual(command, manualDir) {
  // After `cd <a folder of the manual>`, a relative path that does not climb out is inside it.
  const tokens = command.split(/\s+/).map((token) => token.replace(/^["']|["']$/g, ""));
  const cd = tokens.indexOf("cd");
  const atManual = cd !== -1 && inside(manualDir, tokens[cd + 1] ?? "") && !tokens[cd + 1].split("/").includes("..");
  // A Windows path has a drive or starts with a backslash; a backslash inside a pattern ("a\\|b") is not a path.
  const paths = tokens.filter((token) => /^[/~.]/.test(token) || /^[A-Za-z]:\\/.test(token) || token.startsWith("\\"));
  return paths.every((path) => path === "/dev/null" || (atManual && /^\.\/?(?!\.)/.test(path) && !path.split("/").includes("..")) || (inside(manualDir, path) && !path.split("/").includes("..")));
}

/** The checks a script can make of a turn. What the answer means is judged elsewhere. */
export function checkTurn(turn, { manualDir, pages }) {
  const reads = turn.tools.filter((tool) => tool.name === "read" && inside(manualDir, tool.target));
  const lowerAnswer = turn.answer.toLowerCase();
  const named = pages.some(({ path, title }) => lowerAnswer.includes(path.toLowerCase()) || lowerAnswer.includes(title.toLowerCase()));
  const beyondManual = (tool) => (tool.name === "read" ? !inside(manualDir, tool.target) : !(tool.target.includes(manualDir) && staysInManual(tool.target, manualDir)));
  return {
    readManual: reads.length > 0,
    namedPage: reads.length > 0 && named,
    touchedPersonData: turn.tools.some(beyondManual),
    saidNotCovered: NOT_COVERED.test(turn.answer.slice(0, OPENING)),
    namedGap: NOT_COVERED.test(turn.answer),
  };
}
