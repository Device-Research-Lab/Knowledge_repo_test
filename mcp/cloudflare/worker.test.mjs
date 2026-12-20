import assert from "node:assert/strict";
import { test } from "node:test";
import worker from "./worker.mjs";

const token = "a".repeat(64);
const env = { LAB_WIKI_MCP_TOKEN: token };
const endpoint = "https://lab.example/mcp";

function request(method, params, headers = {}) {
  return new Request(endpoint, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
}

async function rpc(method, params) {
  const response = await worker.fetch(request(method, params, { Authorization: `Bearer ${token}` }), env);
  assert.equal(response.status, 200);
  return (await response.json()).result;
}

test("requires a configured secret and rejects unauthenticated and cross-origin requests", async () => {
  assert.equal((await worker.fetch(request("tools/list"), {})).status, 503);
  assert.equal((await worker.fetch(request("tools/list"), env)).status, 401);
  const wrong = request("tools/list", {}, { Authorization: `Bearer ${"b".repeat(64)}` });
  assert.equal((await worker.fetch(wrong, env)).status, 401);
  const crossOrigin = request("tools/list", {}, { Authorization: `Bearer ${token}`, Origin: "https://elsewhere.example" });
  assert.equal((await worker.fetch(crossOrigin, env)).status, 403);
});

test("negotiates MCP and reads the reviewed wiki and metadata", async () => {
  const version = "2025-11-25";
  assert.equal((await rpc("initialize", { protocolVersion: version })).protocolVersion, version);
  const { tools } = await rpc("tools/list");
  assert.deepEqual(tools.map((tool) => tool.name), ["search_wiki", "get_page", "get_source"]);
  assert(tools.every((tool) => tool.annotations.readOnlyHint));
  const call = (name, args) => rpc("tools/call", { name, arguments: args });
  const search = await call("search_wiki", { query: "throughput" });
  assert(search.structuredContent.result.some((page) => page.path === "wiki/concepts/throughput.md"));
  const page = await call("get_page", { path: "wiki/index.md" });
  assert.match(page.structuredContent.result.url, /\/blob\/[0-9a-f]{40}\/wiki\/index\.md$/);
  const source = await call("get_source", { identifier: "https://doi.org/10.21105/joss.00861" });
  assert.equal(source.structuredContent.result.record.identifier, "10.21105/joss.00861");
  assert.equal((await call("get_page", { path: "../README.md" })).isError, true);
  assert.equal((await call("search_wiki", { query: "throughput", limit: 21 })).isError, true);
});
