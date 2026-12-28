import test from "node:test";
import assert from "node:assert/strict";
import { callTool, tools } from "./planner.mjs";
import snapshot from "./data.json" with { type: "json" };

const data = {
  states: ["AK", "CA", "DC", "FL", "TX"],
  industries: {
    "541211": ["Sample industry", [
      null,
      [45, 1, 2, 3, 4, 5, 6, 7, 8, 9],
      [20, 1, 1, 1, 0, 0, 2, 3, 5, 7],
      [39, 3, 1, 2, 3, null, 2, 8, 8, 7],
      [42, 4, 2, 2, 3, 3, 3, 8, 8, 9],
    ]],
  },
};
const filters = { naics: "541211", size: "20-99" };
const compare = args => callTool("compare_us_markets", { ...filters, ...args }, data);

test("publish just two read-only, closed-world tools with strict schemas", () => {
  assert.deepEqual(tools.map(tool => tool.name), ["browse_us_industries", "compare_us_markets"]);
  for (const tool of tools) {
    assert.deepEqual(tool.annotations, {
      readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false,
    });
    assert.equal(tool.inputSchema.additionalProperties, false);
  }
});

test("browse limits results, offers narrower prefixes and handles unknown codes", () => {
  const industries = Object.fromEntries(Array.from({ length: 30 }, (_, i) => [String(541200 + i), ["Label"]]));
  const browse = prefix => callTool("browse_us_industries", { prefix }, { industries });
  const broad = browse("5412");
  assert.equal(broad.totalMatches, 30);
  assert.equal(broad.truncated, true);
  assert.equal(broad.industries.length, 20);
  assert.deepEqual(broad.nextPrefixes, ["54120", "54121", "54122"]);
  assert.deepEqual(browse("54").nextPrefixes, broad.nextPrefixes);
  assert.equal(browse("54122").totalMatches, 10);
  assert.deepEqual(browse("541229").industries, [{ naics: "541229", label: "Label" }]);
  assert.deepEqual(browse("92").industries, []);
  assert.equal(callTool("browse_us_industries", { prefix: "5412" }, data).totalMatches, 1);
});

test("2023 Census CPA example matches original counts and reports incomplete coverage", () => {
  const result = callTool("compare_us_markets", { ...filters, states: ["FL", "NY", "CA", "TX"] }, snapshot);
  assert.equal(result.label, "Offices of Certified Public Accountants");
  assert.deepEqual(result.markets.map(row => [row.state, row.establishments]),
    [["CA", 358], ["TX", 204], ["FL", 202], ["NY", 156]]);
  assert.equal(result.coverage.knownEstablishments, 3133);
  assert.equal(result.coverage.knownStates, 46);
  assert.equal(result.coverage.totalStates, 51);
});

test("all sizes use reported totals and individual bands combine only complete cells", () => {
  for (const [size, expected] of [["all", 45], ["under-20", 6], ["20-99", 9], ["100-499", 13], ["500+", 17]]) {
    assert.equal(compare({ size, states: ["CA"] }).markets[0].establishments, expected);
  }
  assert.equal(compare({ size: "all", states: ["FL"] }).markets[0].establishments, 39);
  assert.equal(compare({ states: ["FL"] }).markets[0].establishments, null);
});

test("shares use all known jurisdictions, missing and withheld counts stay unknown", () => {
  const result = compare({ states: ["TX", "FL", "DC", "AK"] });
  assert.deepEqual(result.markets, [
    { state: "TX", establishments: 6, shareOfKnownPercent: 40 },
    { state: "DC", establishments: 0, shareOfKnownPercent: 0 },
    { state: "AK", establishments: null, shareOfKnownPercent: null },
    { state: "FL", establishments: null, shareOfKnownPercent: null },
  ]);
  assert.equal(result.coverage.knownEstablishments, 15);
  assert.equal(result.coverage.knownStates, 3);
  assert.equal(result.coverage.totalStates, 5);
  assert.equal(result.source.year, 2023);
  assert.deepEqual(compare().markets.map(row => row.state), ["CA", "TX", "DC"]);
});

test("no division by zero or ranking unknown counts", () => {
  const data = { states: ["AK", "DC"], industries: { "541211": ["Label", [null, [0]]] } };
  const result = callTool("compare_us_markets", { ...filters, size: "all" }, data);
  assert.deepEqual(result.markets, [{ state: "DC", establishments: 0, shareOfKnownPercent: null }]);
  assert.equal(result.coverage.knownEstablishments, 0);
  const missing = callTool("compare_us_markets", filters, data);
  assert.deepEqual(missing.markets, []);
  assert.equal(missing.coverage.knownEstablishments, null);
});

test("top ten sorted by count, then by postal code", () => {
  const states = ["TX", "NY", "AL", "PA", "DC", "WA", "AK", "HI", "UT", "SC", "IN", "CA"];
  const rows = states.map((_, i) => [i < 2 ? 10 : i]);
  const result = callTool("compare_us_markets", { ...filters, size: "all" },
    { states, industries: { "541211": ["Label", rows] } });
  assert.equal(result.markets.length, 10);
  assert.deepEqual(result.markets.slice(0, 4).map(row => row.state), ["CA", "IN", "NY", "TX"]);
});

test("reject malformed inputs, unknown fields and arbitrary text without echoing it", () => {
  const bad = "private-example";
  const sanitized = error => error instanceof Error && !error.message.includes(bad);
  assert.throws(() => callTool(bad, {}, data), sanitized);
  for (const prefix of ["5", "54120X", "5412110", "54\n", bad, 54, ["54"], null]) {
    assert.throws(() => callTool("browse_us_industries", { prefix }, data), sanitized);
  }
  for (const args of [null, [], {}, { naics: "541211" }, { size: "all" }, { ...filters, note: bad },
    JSON.parse('{"naics":"541211","size":"all","__proto__":{}}')]) {
    assert.throws(() => callTool("compare_us_markets", args, data), sanitized);
  }
  for (const naics of [541211, "54121", "000000", bad, ["541211"], null]) {
    assert.throws(() => compare({ naics }), sanitized);
  }
  for (const size of ["1-19", bad, "constructor", "__proto__", ["all"], null]) {
    assert.throws(() => compare({ size }), sanitized);
  }
  for (const states of [null, [], ["ca"], ["XX"], ["CA", "CA"], [bad], "CA", ["CA", null], Array(11).fill("CA")]) {
    assert.throws(() => compare({ states }), sanitized);
  }
});
