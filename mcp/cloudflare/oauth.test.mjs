import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

// The OAuth package imports Workers' base class. Test the fetch handler under
// Node with a stub for that class and a local service binding.
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "cloudflare:workers") {
      return {shortCircuit:true,url:"data:text/javascript,export class WorkerEntrypoint {}"};
    }
    return next(specifier, context);
  },
});
const {default: worker} = await import("./oauth.mjs");
hooks.deregister();

const endpoint = "https://lab-literature-wiki-mcp.drlab-mit.workers.dev/mcp";
const oldKey = "a".repeat(64);
const env = {
  LAB_WIKI_MCP_TOKEN: oldKey,
  AUTH_SERVER: {
    async validateToken(audience, token) {
      assert.equal(audience,endpoint);
      if (token === "invalid") return null;
      return {
        audience: token === "wrong-site" ? "https://example.org/mcp" : audience,
        scope: token === "wrong-scope" ? [] : ["wiki:read"],
        props: {},
      };
    },
  },
};
const list = token => worker.fetch(new Request(endpoint,{
  method:"POST", headers:token ? {Authorization:"Bearer " + token} : {},
  body:JSON.stringify({jsonrpc:"2.0",id:1,method:"tools/list"}),
}),env,{});

test("discovery identifies the wiki and the lab issuer", async () => {
  const response = await list();
  assert.equal(response.status,401);
  const url = response.headers.get("www-authenticate").match(/resource_metadata="([^"]+)"/)[1];
  const data = await (await worker.fetch(new Request(url),env,{})).json();
  assert.equal(data.resource,endpoint);
  assert.deepEqual(data.authorization_servers,["https://drl-mcp-auth-1504794036.drlab-mit.workers.dev"]);
});

test("require valid wiki audience and read scope, preserve legacy access", async () => {
  assert.equal((await list("invalid")).status,401);
  assert.equal((await list("wrong-site")).status,401);
  assert.equal((await list("wrong-scope")).status,403);
  for (const credential of ["oauth-reader",oldKey]) {
    const result = await list(credential);
    assert.equal(result.status,200);
    assert.equal((await result.json()).result.tools.length,3);
  }
});
