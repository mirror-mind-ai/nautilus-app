// Spawns the app's Pi in RPC mode with given flags, asks get_commands and `/mcp`, and records what comes back.
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
const [node, cli, cwd, home, waitMs, ...flags] = process.argv.slice(2);
const t0 = Date.now();
const child = spawn(node, [cli, "--mode", "rpc", ...flags], { cwd, env: { PATH: process.env.PATH, HOME: home, TMPDIR: process.env.TMPDIR }, stdio: ["pipe", "pipe", "pipe"] });
const out = []; let stderr = "";
child.stderr.on("data", (d) => (stderr += d));
createInterface({ input: child.stdout }).on("line", (line) => { try { out.push({ t: Date.now() - t0, ...JSON.parse(line) }); } catch { out.push({ t: Date.now() - t0, raw: line }); } });
const send = (m) => child.stdin.write(JSON.stringify(m) + "\n");
send({ id: "s", type: "get_state" });
setTimeout(() => { send({ id: "c", type: "get_commands" }); send({ id: "m", type: "prompt", message: "/mcp" }); }, Number(waitMs));
setTimeout(() => {
  child.kill("SIGTERM");
  const state = out.find((o) => o.id === "s");
  const cmds = out.find((o) => o.id === "c");
  const mcp = out.filter((o) => o.id !== "s" && o.id !== "c");
  console.log(JSON.stringify({ t0, flags, firstResponseMs: state?.t, stateOk: state?.success, stateError: state?.error,
    hasMcpCommand: cmds?.data?.commands?.some?.((c) => c.name === "mcp"), commands: cmds?.data?.commands?.map?.((c) => c.name),
    mcpOutput: mcp.map((o) => JSON.stringify(o).slice(0, 600)), stderr: stderr.slice(0, 1500) }, null, 1));
}, Number(waitMs) + 3000);
