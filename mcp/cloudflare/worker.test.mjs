import assert from "node:assert/strict";
import { test } from "node:test";
import { handleWiki } from "./worker.mjs";

const endpoint = "https://lab.example/mcp";

function request(method, params, headers = {}) {
  return new Request(endpoint, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
}

async function rpc(method, params) {
  const response = await handleWiki(request(method, params));
  assert.equal(response.status, 200);
  return (await response.json()).result;
}

test("rejects a cross-origin request after authentication", async () => {
  const crossOrigin = request("tools/list", {}, { Origin: "https://elsewhere.example" });
  assert.equal((await handleWiki(crossOrigin)).status, 403);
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
