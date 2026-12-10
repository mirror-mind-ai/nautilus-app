// A minimal stdio MCP server for the measurement: logs every request with a timestamp.
import { appendFileSync } from "node:fs";
import { createInterface } from "node:readline";
const [log, name, mode] = [process.argv[2], process.argv[3] ?? "probe", process.argv[4] ?? "ok"];
const note = (line) => appendFileSync(log, `${Date.now()} ${name} ${line}\n`);
note(`start pid=${process.pid} cwd=${process.cwd()} PATH=${process.env.PATH} HOME=${process.env.HOME}`);
if (mode === "exit") { note("exiting at once"); process.exit(3); }
const send = (msg) => process.stdout.write(JSON.stringify(msg) + "\n");
createInterface({ input: process.stdin }).on("line", (line) => {
  let req; try { req = JSON.parse(line); } catch { return; }
  note(`recv ${req.method}${req.params?.name ? " " + req.params.name : ""}`);
  if (req.id === undefined) return;
  if (req.method === "initialize") send({ jsonrpc: "2.0", id: req.id, result: { protocolVersion: req.params.protocolVersion, capabilities: { tools: {} }, serverInfo: { name, version: "0.0.1" }, instructions: "Probe server for the measurement." } });
  else if (req.method === "tools/list") send({ jsonrpc: "2.0", id: req.id, result: { tools: [{ name: "echo", description: "Echo the text back", inputSchema: { type: "object", properties: { text: { type: "string" } }, required: ["text"] } }] } });
  else if (req.method === "tools/call") send({ jsonrpc: "2.0", id: req.id, result: { content: [{ type: "text", text: `echo: ${req.params.arguments?.text}` }] } });
  else send({ jsonrpc: "2.0", id: req.id, error: { code: -32601, message: "not found" } });
});
process.stdin.on("end", () => { note("stdin closed"); process.exit(0); });
