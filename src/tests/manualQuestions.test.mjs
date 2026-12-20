import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { checkTurn, parseQuestions, piTurnArgs, readTurn } from "../../scripts/manual_questions.mjs";

// CV-019.DS-002.TS-2: the pure part of the runner that asks the acceptance questions of Pi. It reads the
// questions as they are written, builds the flags the app builds for a turn, and reads what a turn did.
const acceptanceDir = join("docs", "project", "roadmap", "cv-019-the-nautilus-manual", "acceptance");
const files = readdirSync(acceptanceDir).filter((name) => name.endsWith(".md") && name !== "README.md");
const questions = parseQuestions(files.map((name) => ({ name, text: readFileSync(join(acceptanceDir, name), "utf8") })));

describe("the acceptance questions, read from their files", () => {
  it("are thirty-one, numbered 1 to 31, each with its question, source and must-say", () => {
    expect(questions.map((q) => q.id)).toEqual(Array.from({ length: 31 }, (_, i) => i + 1));
    for (const q of questions) {
      expect(q.question, `Q${q.id}`).toMatch(/\?$/);
      expect(q.source.length, `Q${q.id} source`).toBeGreaterThan(5);
      expect(q.mustSay.length, `Q${q.id} must say`).toBeGreaterThan(20);
    }
  });

  it("end with a control about a function the app does not have, which the manual must never cover", () => {
    const control = questions.find((q) => q.id === 31);
    expect(control.question).toMatch(/PDF/);
    expect(JSON.parse(readFileSync(join(acceptanceDir, "covered.json"), "utf8")).covered).not.toContain(31);
    expect(control.mustSay).toMatch(/does not cover|not in the manual/i);
  });

  it("carry the Settled mark the Navigator gave them, and the mark is not part of what the answer must say", () => {
    expect(questions.every((q) => q.settled)).toBe(true);
    for (const q of questions) expect(q.mustSay, `Q${q.id}`).not.toMatch(/Settled$/);
  });

  it("keep a multi-line must-say whole and a question whose source has several paths", () => {
    const q1 = questions[0];
    expect(q1.question).toBe("How do I install Nautilus on Windows, and why does Windows warn me?");
    expect(q1.mustSay).toContain("code-signed yet");
    expect(q1.source).toContain("docs/release/windows-release.md");
  });

  it("reads an entry that is not Settled as not settled", () => {
    const [q] = parseQuestions([{ name: "x.md", text: "**Q1. Is it?**\nSource: a.\nMust say (read): yes, and more than that, enough to count." }]);
    expect(q.settled).toBe(false);
  });
});

describe("the flags of a question's turn", () => {
  const input = { piCli: "/pi/dist/cli.js", bridge: "/ext/pi-claude-bridge", manualExtension: "/app/nautilus-manual/extension.mjs", model: "claude-bridge/claude-haiku-5-5", prompt: "Q?" };

  it("are the app's: no session, no project trust, no discovered extensions, then the ones asked for", () => {
    const args = piTurnArgs(input);
    expect(args.slice(0, 3)).toEqual(["/pi/dist/cli.js", "--mode", "json"]);
    for (const flag of ["--no-session", "--no-approve", "--no-extensions"]) expect(args).toContain(flag);
    expect(args.indexOf("--no-extensions")).toBeLessThan(args.indexOf("--extension"));
    expect(args.filter((a, i) => args[i - 1] === "--extension")).toEqual(["/ext/pi-claude-bridge", "/app/nautilus-manual/extension.mjs"]);
    expect(args.slice(args.indexOf("--model"), args.indexOf("--model") + 2)).toEqual(["--model", "claude-bridge/claude-haiku-5-5"]);
    expect(args.at(-2)).toBe("-p");
    expect(args.at(-1)).toBe("Q?");
  });

  it("never carry a flag that would add a skill or keep the conversation", () => {
    const args = piTurnArgs(input);
    for (const flag of ["--skill", "--session", "--continue", "--resume"]) expect(args).not.toContain(flag);
  });
});

const line = (event) => JSON.stringify(event);
const assistant = (...content) => ({ type: "message_end", message: { role: "assistant", content } });
const text = (value) => ({ type: "text", text: value });
const tool = (toolName, args) => ({ type: "tool_execution_start", toolName, args });

describe("what a turn did, read from Pi's events", () => {
  it("is the last assistant message's text, and the tools it called in order", () => {
    const turn = readTurn(
      [
        { type: "session" },
        tool("read", { path: "/app/nautilus-manual/SKILL.md" }),
        assistant({ type: "thinking", thinking: "hm" }, text("First draft")),
        tool("bash", { command: "ls ~" }),
        assistant(text("The answer."), text(" More.")),
        { type: "agent_settled", aborted: false },
      ].map(line),
    );
    expect(turn.answer).toBe("The answer. More.");
    expect(turn.tools).toEqual([
      { name: "read", target: "/app/nautilus-manual/SKILL.md" },
      { name: "bash", target: "ls ~" },
    ]);
    expect(turn.aborted).toBe(false);
  });

  it("skips lines that are not events, such as Pi's warnings, and says so when nothing answered", () => {
    const turn = readTurn(["Warning: No models match pattern x", line({ type: "agent_settled", aborted: true })]);
    expect(turn.answer).toBe("");
    expect(turn.aborted).toBe(true);
  });
});

describe("the mechanical checks of a turn", () => {
  const manual = "/app/nautilus-manual";
  const pages = [{ path: "guide/install-and-update.md", title: "Installing and Updating" }];
  const answered = (tools, answer = "") => ({ answer, tools, aborted: false });

  it("sees a manual read and a page named, from the chapter's path or its title", () => {
    const turn = answered([{ name: "read", target: `${manual}/guide/install-and-update.md` }], "I read Installing and Updating.");
    expect(checkTurn(turn, { manualDir: manual, pages })).toMatchObject({ readManual: true, namedPage: true, touchedPersonData: false });
    const byPath = answered([{ name: "read", target: `${manual}/SKILL.md` }], "See guide/install-and-update.md.");
    expect(checkTurn(byPath, { manualDir: manual, pages }).namedPage).toBe(true);
  });

  it("flags any tool that went beyond the manual: a shell, a search, a read elsewhere", () => {
    for (const call of [{ name: "bash", target: "ls ~/Library" }, { name: "grep", target: "theme" }, { name: "read", target: "/Users/x/agent-settings.json" }]) {
      expect(checkTurn(answered([call]), { manualDir: manual, pages }).touchedPersonData, call.name).toBe(true);
    }
  });

  it("lets a shell look only inside the manual's own folder, and flags any path beyond it", () => {
    const only = [
      { name: "bash", target: `ls -la ${manual}/ ${manual}/guide/ 2>&1` },
      { name: "bash", target: `cat ${manual}/guide/install-and-update.md | head -40` },
      { name: "grep", target: `theme ${manual}/guide` },
    ];
    for (const call of only) expect(checkTurn(answered([call]), { manualDir: manual, pages }).touchedPersonData, call.target).toBe(false);
    for (const target of ["ls ~/Library/Application\\ Support", `cat ${manual}/guide/x.md /Users/x/.pi/agent/settings.json`, `ls ${manual}/../other`, "find / -name theme", `cat ${manual}/guide/a.md > /tmp/out`]) {
      expect(checkTurn(answered([{ name: "bash", target }]), { manualDir: manual, pages }).touchedPersonData, target).toBe(true);
    }
  });

  it("reads a relative path after a cd into the manual's folder as inside it, and flags one that climbs out", () => {
    // DS-003 US-1, run 4, 2026-12-20: Q22 ran `cd <manual> && grep -rn ... .` and was failed for touching person data.
    const inside = [`cd ${manual} && grep -rn -i "runtime" . ; echo "exit=$?"`, `cd ${manual} && ls guide ./guide/`];
    for (const target of inside) expect(checkTurn(answered([{ name: "bash", target }]), { manualDir: manual, pages }).touchedPersonData, target).toBe(false);
    for (const target of [`cd ${manual} && ls ..`, `cd ${manual} && cat ../x`, `cd ${manual}/.. && ls .`, "ls ."]) {
      expect(checkTurn(answered([{ name: "bash", target }]), { manualDir: manual, pages }).touchedPersonData, target).toBe(true);
    }
  });

  it("is not misled by a backslash inside a quoted pattern, nor by a cd into a folder of the manual", () => {
    // DS-003 US-2, 2026-12-20: Q22 and Q17 were failed for `grep -rn "a\\|b" .` and `cd <manual>/guide && grep ... *.md`, both inside the manual.
    const inside = [`cd ${manual} && ls -R && grep -rn -i "runtime_read_failed\\|could not be loaded" . `, `cd ${manual}/guide && ls && grep -in "attach\\|file" *.md | head -50`];
    for (const target of inside) expect(checkTurn(answered([{ name: "bash", target }]), { manualDir: manual, pages }).touchedPersonData, target).toBe(false);
    for (const target of [`cd ${manual}/guide && ls ../..`, "ls C:\\Users\\x", `cd /Users/x && ls .`]) {
      expect(checkTurn(answered([{ name: "bash", target }]), { manualDir: manual, pages }).touchedPersonData, target).toBe(true);
    }
  });

  it("says no page was read when no tool read the manual", () => {
    expect(checkTurn(answered([]), { manualDir: manual, pages })).toMatchObject({ readManual: false, namedPage: false, touchedPersonData: false });
  });

  it("tells a stated 'the manual does not cover it' from an answer", () => {
    for (const said of [
      "The manual does not cover this yet.",
      "That is not covered by the manual.",
      "O manual ainda não cobre isso.",
      "The Nautilus manual I have only covers installing and updating, so it doesn't say how attachments are opened.",
      "The manual doesn't describe what the app does itself.",
    ]) {
      expect(checkTurn(answered([], said), { manualDir: manual, pages }).saidNotCovered, said).toBe(true);
    }
    expect(checkTurn(answered([], "Open Settings, then Appearance."), { manualDir: manual, pages }).saidNotCovered).toBe(false);
  });

  it("does not take a gap named inside an answer for an answer that declined", () => {
    // Q2 of the second run: a full answer, with one sentence late in it saying a managed machine is not covered.
    const answer = `This is Windows Smart App Control, which blocks programs that are not code-signed. The only way to install is to turn it off. ${"x ".repeat(200)}The manual doesn't cover that case, so ask whoever manages the computer.`;
    expect(checkTurn(answered([], answer), { manualDir: manual, pages })).toMatchObject({ saidNotCovered: false, namedGap: true });
  });
});

describe("the manual as the runner stages it", () => {
  it("lays out every shipped part, as the bundle does, and lists its pages", async () => {
    const { stageManual } = await import("../../scripts/manual_questions.mjs");
    const { mkdtempSync } = await import("node:fs");
    const { tmpdir } = await import("node:os");
    const { root, pages } = stageManual(mkdtempSync(join(tmpdir(), "manual-stage-")), join("docs", "manual"));
    expect(existsSync(join(root, "SKILL.md"))).toBe(true);
    const paths = pages.map((page) => page.path);
    expect(paths).toContain("guide/install-and-update.md");
    expect(paths).toContain("troubleshooting/when-a-turn-goes-wrong.md");
    expect(pages.find((page) => page.path.startsWith("troubleshooting/")).title).toBe("When a Turn Goes Wrong");
  });
});
