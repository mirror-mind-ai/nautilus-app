#!/usr/bin/env node
// CV-019.DS-002.TS-2: asks the acceptance questions of the agent, one Pi process each, and writes what came back.
// It stages the manual as the bundle lays it out (`nautilus-manual/SKILL.md`, `extension.mjs`, `guide/`), so the
// agent reads what a build ships and not the repository. A run belongs to a model and a date; it is a record, not a verdict.
import { spawn } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { checkTurn, parseQuestions, piTurnArgs, readTurn } from "./manual_questions.mjs";

const USAGE = `Usage: manual_questions_run.mjs --pi-cli <cli.js> [--node <node>] [--model <provider/model>] [--bridge <dir>] [--only 1,2] [--out <dir>] [--timeout-s 240]
  --pi-cli   the app's Pi, e.g. ~/Library/Application Support/ai.mirrormind.nautilus.dev/pi/pi-<v>/node_modules/@earendil-works/pi-coding-agent/dist/cli.js
  --bridge   the claude-bridge extension (default ~/.pi/agent/npm/node_modules/pi-claude-bridge)`;

function options(argv) {
  const found = {};
  for (let i = 0; i < argv.length; i += 2) {
    if (!argv[i]?.startsWith("--") || argv[i + 1] === undefined) throw new Error(USAGE);
    found[argv[i].slice(2)] = argv[i + 1];
  }
  if (!found["pi-cli"]) throw new Error(USAGE);
  return {
    piCli: resolve(found["pi-cli"]),
    node: found.node ?? process.execPath,
    model: found.model ?? "claude-bridge/claude-haiku-5-5",
    bridge: resolve(found.bridge ?? join(homedir(), ".pi", "agent", "npm", "node_modules", "pi-claude-bridge")),
    only: found.only ? found.only.split(",").map(Number) : null,
    out: resolve(found.out ?? join(".tmp", "manual-runs")),
    timeoutMs: Number(found["timeout-s"] ?? 240) * 1000,
  };
}

function stageManual(stage) {
  const root = join(stage, "nautilus-manual");
  mkdirSync(root, { recursive: true });
  cpSync(join("docs", "manual", "_skill"), root, { recursive: true });
  cpSync(join("docs", "manual", "guide"), join(root, "guide"), { recursive: true });
  const pages = readdirSync(join(root, "guide"), { recursive: true })
    .filter((name) => name.endsWith(".md"))
    .map((name) => ({ path: `guide/${name}`, title: readFileSync(join(root, "guide", name), "utf8").match(/^# (.+)$/m)?.[1] ?? name }));
  return { root, pages };
}

// The person's own variables (MIRROR_*, DB_PATH, PI_*) never reach a question's turn; the login lives in HOME.
const cleanEnv = () => ({ PATH: process.env.PATH, HOME: homedir(), USER: process.env.USER, LOGNAME: process.env.LOGNAME, SHELL: process.env.SHELL, TMPDIR: process.env.TMPDIR });

function ask(settings, manualExtension, question, cwd) {
  const args = piTurnArgs({ piCli: settings.piCli, bridge: settings.bridge, manualExtension, model: settings.model, prompt: question.question });
  return new Promise((done) => {
    const child = spawn(settings.node, args, { cwd, env: cleanEnv(), stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    let err = "";
    const timer = setTimeout(() => child.kill("SIGKILL"), settings.timeoutMs);
    child.stdout.on("data", (chunk) => (out += chunk));
    child.stderr.on("data", (chunk) => (err += chunk));
    child.on("close", (code, signal) => {
      clearTimeout(timer);
      done({ turn: readTurn(out.split("\n")), code, timedOut: signal === "SIGKILL", stderr: err.slice(-400) });
    });
  });
}

async function main() {
  const settings = options(process.argv.slice(2));
  const questions = parseQuestions(
    readdirSync(join("docs", "project", "roadmap", "cv-019-the-nautilus-manual", "acceptance"))
      .filter((name) => name.endsWith(".md") && name !== "README.md")
      .map((name) => ({ name, text: readFileSync(join("docs", "project", "roadmap", "cv-019-the-nautilus-manual", "acceptance", name), "utf8") })),
  ).filter((question) => !settings.only || settings.only.includes(question.id));
  // Pi reports the real path of what it reads, and a temp folder on macOS is a link (/var -> /private/var).
  const stage = realpathSync(mkdtempSync(join(tmpdir(), "manual-run-")));
  const { root, pages } = stageManual(stage);
  const extension = join(root, "extension.mjs");
  const results = [];
  for (const question of questions) {
    const cwd = mkdtempSync(join(stage, `q${question.id}-`));
    const { turn, code, timedOut, stderr } = await ask(settings, extension, question, cwd);
    const checks = checkTurn(turn, { manualDir: root, pages });
    results.push({ id: question.id, question: question.question, answer: turn.answer, tools: turn.tools, checks, code, timedOut, stderr: turn.answer ? "" : stderr });
    console.log(`Q${question.id} manual=${checks.readManual} page=${checks.namedPage} notCovered=${checks.saidNotCovered} personData=${checks.touchedPersonData}${turn.answer ? "" : " NO ANSWER"}`);
  }
  mkdirSync(settings.out, { recursive: true });
  const file = join(settings.out, `${new Date().toISOString().replace(/[:.]/g, "-")}-${settings.model.replace(/\W+/g, "-")}.json`);
  writeFileSync(file, JSON.stringify({ model: settings.model, date: new Date().toISOString(), results }, null, 2));
  console.log(`Wrote ${file}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
