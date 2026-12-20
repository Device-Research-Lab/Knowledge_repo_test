# Lab wiki MCP on Cloudflare Workers

The Worker serves `search_wiki`, `get_page`, and `get_source` over Streamable HTTP at `/mcp`. It serves only Git-tracked wiki Markdown and source JSON from the deployed revision. Results link to that revision. The package uses a single Worker and no paid bindings.

## GitHub sign-in

Deploy the lab authorization Worker `drl-mcp-auth-1504794036` first in the same account. The Worker entrypoint in this directory is `oauth.mjs`. It publishes discovery metadata and validates wiki tokens through the AUTH_SERVER service binding. The wiki receives no GitHub credentials. Its original shared reader token remains valid during migration and bypasses membership checks. Retire this fallback after all clients migrate.

For a pilot, keep the old connection in place and add a separate OAuth alias without an Authorization header. Sign in using an active Device-Research-Lab GitHub membership.

```sh
codex mcp add lab-wiki-oauth --url https://lab-literature-wiki-mcp.drlab-mit.workers.dev/mcp
codex mcp login lab-wiki-oauth
```

In a fresh session check the tools for that specific alias and search for throughput. Confirm the returned revision matches the deployed SHA. For Claude Code, add the same URL with `claude mcp add --transport http lab-wiki-oauth https://lab-literature-wiki-mcp.drlab-mit.workers.dev/mcp` and authenticate via `/mcp`.

If the rollout fails, restore the earlier wiki Worker version before detaching the service binding.

## Deploy from GitHub

1. Keep the existing Cloudflare account, workers.dev subdomain, Worker name and /mcp path.
2. Give this repository access to the organization Actions secrets `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN` and `DRL_MCP_TOKEN`. Use **Workers Scripts: Edit** on the lab account for the Cloudflare API token. Check for same-name repository overrides before rotating credentials. The shared reader token must be 64 lowercase hex characters. The workflow maps it to the existing `LAB_WIKI_MCP_TOKEN` binding. Confirm all token holders may read the wiki before deployment.
3. On the default branch, run **Actions → Deploy wiki MCP to Cloudflare → Run workflow** after review. The workflow checks the wiki, builds from the selected commit, tests the Worker, and deploys it with its access secret. The Wrangler output gives the `workers.dev` hostname. Rerun the workflow to publish newer reviewed wiki content.

You can also deploy from a clean checkout of the reviewed revision using a locally authenticated Wrangler session and the shared reader value injected securely as `LAB_WIKI_MCP_TOKEN`.

```sh
cd mcp/cloudflare
npm ci
npm run build
npm test
npm run deploy
```

## Shared-token fallback for existing clients

After deployment, set `DRL_MCP_TOKEN` in the Codex process environment using your approved secret manager. Register the actual Worker URL once.

```sh
codex mcp add lab-wiki-cloudflare \
  --url https://lab-literature-wiki-mcp.<workers-subdomain>.workers.dev/mcp \
  --bearer-token-env-var DRL_MCP_TOKEN
```

For existing clients, update the credential reference and keep the URL unchanged. Only distribute this token to readers authorized for every participating server. Test retrieval in a fresh session and check that the superseded token is rejected after rotation. Rotating the shared token requires updating all participating Workers and clients.
