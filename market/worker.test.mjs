import test from "node:test";
import assert from "node:assert/strict";
import worker from "./worker.mjs";

const domain = "https://planner.example.org";
const send = (body, headers = {}) => worker.fetch(new Request(domain + "/mcp", {
  method: "POST", headers: { "content-type": "application/json", ...headers }, body,
}));
const rpc = (method, params, id = 0) => send(JSON.stringify({ jsonrpc: "2.0", id, method, params }));
const run = async (name, args) => (await (await rpc("tools/call", { name, arguments: args })).json()).result;
const resultOf = async (name, args) => JSON.parse((await run(name, args)).content[0].text);

test("stateless MCP handshake and capabilities", async () => {
  for (const protocolVersion of ["2025-11-25", "2025-06-18", "2025-03-26"]) {
    const response = await (await rpc("initialize", { protocolVersion })).json();
    assert.equal(response.id, 0);
    assert.equal(response.result.protocolVersion, protocolVersion);
    assert.deepEqual(Object.keys(response.result.capabilities), ["tools"]);
  }
  assert.equal((await send('{"jsonrpc":"2.0","method":"notifications/initialized"}')).status, 202);
  assert.equal((await (await rpc("tools/list")).json()).result.tools.length, 2);
  assert.equal((await (await rpc("ping", {}, "hello")).json()).id, "hello");
  assert.equal((await (await rpc("send")).json()).error.code, -32601);
  assert.equal((await (await rpc("tools/call", { name: "send" })).json()).error.code, -32602);
});

test("review examples use real counts, no marketing or outreach operations", async () => {
  const { industries } = await resultOf("browse_us_industries", { prefix: "5412" });
  assert.match(industries.find(i => i.naics === "541211").label, /Certified Public Accountants/);
  for (const [filters, expected] of [
    [{ naics: "541211", size: "20-99", states: ["TX", "CA"] }, [["CA", 358], ["TX", 204]]],
    [{ naics: "541211", size: "20-99", states: ["NY", "FL"] }, [["FL", 202], ["NY", 156]]],
    [{ naics: "621210", size: "all" }, [["CA", 22757], ["TX", 11902], ["FL", 9039]]],
  ]) {
    const result = await resultOf("compare_us_markets", filters);
    assert.equal(result.source.year, 2023);
    assert.deepEqual(result.markets.slice(0, expected.length).map(x => [x.state, x.establishments]), expected);
    assert.doesNotMatch(JSON.stringify(result), /sdrautopilot|sign up/i);
  }
  const unknown = await resultOf("compare_us_markets", { naics: "113110", size: "20-99" });
  assert.equal(unknown.coverage.knownEstablishments, null);
});

test("reject private fields, unsupported states and invalid requests without reflecting data", async () => {
  const args = { naics: "541211", size: "all" };
  const bad = await run("compare_us_markets", { ...args, pitch: "private example" });
  assert.equal(bad.isError, true);
  assert.doesNotMatch(JSON.stringify(bad), /private example/);
  const state = await run("compare_us_markets", { ...args, states: ["ON"] });
  assert.match(state.content[0].text, /state/);
  for (const input of ["", "{", "[]", "null", '{"method":"ping"}']) {
    assert.equal((await send(input)).status, 400);
  }
  assert.equal((await send("x".repeat(16385))).status, 413);
  assert.equal((await send("{}", { origin: "https://other.example" })).status, 403);
  assert.equal((await send("{}", { "content-type": "text/plain" })).status, 415);
  assert.equal((await send("{}", { "mcp-protocol-version": "invalid" })).status, 400);
  assert.equal((await worker.fetch(new Request(domain + "/mcp"))).status, 405);
});

test("serve only the configured ownership proof at its dedicated path", async () => {
  const url = domain + "/.well-known/openai-apps-challenge";
  assert.equal((await worker.fetch(new Request(url))).status, 404);
  const env = { OPENAI_CHALLENGE: "fixture" };
  assert.equal(await (await worker.fetch(new Request(url), env)).text(), "fixture");
  assert.equal((await worker.fetch(new Request(url + "/x"), env)).status, 404);
});
