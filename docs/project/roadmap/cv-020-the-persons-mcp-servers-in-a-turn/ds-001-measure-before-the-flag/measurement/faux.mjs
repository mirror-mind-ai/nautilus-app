// A fake OpenAI chat-completions endpoint: first answer calls a tool, the next one says "done". Logs each request.
import { createServer } from "node:http";
import { writeFileSync } from "node:fs";
const [port, dir, toolName, script] = process.argv.slice(2);
let n = 0;
createServer((req, res) => {
  let body = ""; req.on("data", (d) => (body += d)).on("end", () => {
    const r = JSON.parse(body); n += 1; writeFileSync(`${dir}/req-${n}.json`, JSON.stringify(r, null, 1));
    res.writeHead(200, { "content-type": "text/event-stream" });
    const chunk = (delta, finish) => res.write(`data: ${JSON.stringify({ id: "c" + n, object: "chat.completion.chunk", created: 0, model: r.model, choices: [{ index: 0, delta, finish_reason: finish }] })}\n\n`);
    const hasToolResult = r.messages.some((m) => m.role === "tool");
    const tool = (r.tools ?? []).find((t) => t.function.name === toolName);
    if (!hasToolResult && tool) {
      const param = Object.keys(tool.function.parameters?.properties ?? { code: 1 })[0];
      chunk({ role: "assistant", tool_calls: [{ index: 0, id: "call_1", type: "function", function: { name: toolName, arguments: JSON.stringify({ [param]: script }) } }] }, null);
      chunk({}, "tool_calls");
    } else {
      chunk({ role: "assistant", content: hasToolResult ? "done" : `no tool ${toolName} offered` }, null);
      chunk({}, "stop");
    }
    res.write(`data: ${JSON.stringify({ id: "u", object: "chat.completion.chunk", created: 0, model: r.model, choices: [], usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 } })}\n\n`);
    res.end("data: [DONE]\n\n");
  });
}).listen(Number(port), "127.0.0.1");
