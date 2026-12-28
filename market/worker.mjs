import { tools, callTool, FilterError } from "./planner.mjs";
import snapshot from "./data.json" with { type: "json" };

// Stateless Streamable HTTP. No sessions, account access, external calls or writes.
const versions = ["2025-11-25", "2025-06-18", "2025-03-26"];
const maxBytes = 16384;
const headers = { "cache-control": "no-store", "x-content-type-options": "nosniff" };
const json = (object, status = 200) => Response.json(object, { status, headers });
const record = value => value !== null && typeof value === "object" && !Array.isArray(value);
const failure = (id, code, message, status = 200) =>
  json({ jsonrpc: "2.0", id, error: { code, message } }, status);

async function readMessage(request) {
  const reader = request.body?.getReader();
  if (!reader) throw new SyntaxError();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let length = 0, body = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return JSON.parse(body + decoder.decode());
    length += value.byteLength;
    if (length > maxBytes) {
      await reader.cancel();
      throw new RangeError();
    }
    body += decoder.decode(value, { stream: true });
  }
}

function dispatch(message) {
  if (!record(message) || message.jsonrpc !== "2.0" || typeof message.method !== "string"
      || ("id" in message && typeof message.id !== "string" && !Number.isSafeInteger(message.id))) {
    return failure(null, -32600, "Invalid Request", 400);
  }
  if (!("id" in message)) return new Response(null, { status: 202 });
  const { id, method, params = {} } = message;
  const ok = result => json({ jsonrpc: "2.0", id, result });
  const invalid = () => failure(id, -32602, "Invalid params");
  if (!record(params)) return invalid();
  switch (method) {
    case "initialize":
      if (typeof params.protocolVersion !== "string") return invalid();
      return ok({
        protocolVersion: versions.includes(params.protocolVersion) ? params.protocolVersion : versions[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "first-customers", version: "1.1.0" },
      });
    case "ping": return ok({});
    case "tools/list": return ok({ tools });
    case "tools/call": {
      if (!tools.some(tool => tool.name === params.name)) return invalid();
      try {
        const result = callTool(params.name, params.arguments, snapshot);
        return ok({ content: [{ type: "text", text: JSON.stringify(result) }] });
      } catch (error) {
        if (!(error instanceof FilterError)) return failure(id, -32603, "Market lookup unavailable");
        return ok({ isError: true, content: [{ type: "text", text: error.message }] });
      }
    }
    default: return failure(id, -32601, "Method not found");
  }
}

export default {
  async fetch(request, env = {}) {
    const url = new URL(request.url);
    if (url.pathname === "/.well-known/openai-apps-challenge" && env.OPENAI_CHALLENGE
        && request.method === "GET") return new Response(env.OPENAI_CHALLENGE, { headers });
    if (url.pathname === "/" && request.method === "GET") {
      return json({ name: "First Customers", version: "1.1.0", endpoint: "/mcp",
        privacy: "https://github.com/tkachuk2222/first-customers/blob/main/PRIVACY-OPENAI.md" });
    }
    if (url.pathname !== "/mcp" || url.search) return new Response(null, { status: 404 });
    const origin = request.headers.get("origin");
    if (origin !== null && ![url.origin, "https://chatgpt.com", "https://platform.openai.com"].includes(origin)) {
      return new Response(null, { status: 403 });
    }
    if (request.method !== "POST") return new Response(null, { status: 405, headers: { Allow: "POST" } });
    const protocol = request.headers.get("mcp-protocol-version");
    if (protocol !== null && !versions.includes(protocol)) return new Response(null, { status: 400 });
    if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
      return new Response(null, { status: 415 });
    }
    if (Number(request.headers.get("content-length")) > maxBytes) return new Response(null, { status: 413 });
    let message;
    try {
      message = await readMessage(request);
    } catch (error) {
      if (error instanceof RangeError) return new Response(null, { status: 413 });
      return failure(null, -32700, "Parse error", 400);
    }
    return dispatch(message);
  },
};
