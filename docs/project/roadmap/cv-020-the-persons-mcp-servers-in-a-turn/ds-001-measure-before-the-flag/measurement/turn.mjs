// Spawns the app's Pi in RPC mode, sends one prompt, waits for agent_settled, prints the tool and UI events.
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
const [node, cli, cwd, home, ...flags] = process.argv.slice(2);
const child = spawn(node, [cli, "--mode", "rpc", ...flags], { cwd, env: { PATH: process.env.PATH, HOME: home, TMPDIR: process.env.TMPDIR }, stdio: ["pipe", "pipe", "pipe"] });
let stderr = ""; child.stderr.on("data", (d) => (stderr += d));
const seen = [];
const finish = () => { child.kill("SIGTERM"); console.log(JSON.stringify({ seen, stderr: stderr.slice(0, 800) }, null, 1)); process.exit(0); };
createInterface({ input: child.stdout }).on("line", (line) => {
  let e; try { e = JSON.parse(line); } catch { return; }
  if (e.type?.startsWith("tool_execution") || e.type === "extension_ui_request" || e.type === "response")
    seen.push(JSON.stringify({ type: e.type, toolName: e.toolName, args: e.args, isError: e.isError, result: e.result?.content?.map?.((c) => c.text).join("|").slice(0, 400), message: e.message, success: e.success, error: e.error }));
  if (e.type === "message_end" && e.message?.role === "assistant") seen.push("assistant: " + JSON.stringify(e.message.content).slice(0, 300));
  if (e.type === "agent_settled") finish();
});
child.stdin.write(JSON.stringify({ id: "p", type: "prompt", message: "Call the probe echo tool with the text hi." }) + "\n");
setTimeout(finish, 30000);
