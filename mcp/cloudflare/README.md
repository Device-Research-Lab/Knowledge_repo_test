# Lab wiki MCP on Cloudflare Workers

The Worker serves `search_wiki`, `get_page`, and `get_source` over Streamable HTTP at `/mcp`. It serves only Git-tracked wiki Markdown and source JSON from the deployed revision. Results link to that revision. The package uses a single Worker and no paid bindings.

## Deploy from GitHub

1. Create or select the lab's Cloudflare account on Workers Free, and set up its `workers.dev` subdomain in the Workers dashboard.
2. In this repository's GitHub Actions secrets, set `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`. Use an account-scoped Cloudflare token with **Workers Scripts: Edit** for that account. Set `LAB_WIKI_MCP_TOKEN` to a secret from `openssl rand -hex 32`. The first two values are for deployment. The third is for MCP clients.
3. On the default branch, run **Actions → Deploy wiki MCP to Cloudflare → Run workflow** after review. The workflow checks the wiki, builds from the selected commit, tests the Worker, and deploys it with its access secret. The Wrangler output gives the `workers.dev` hostname. Rerun the workflow to publish newer reviewed wiki content.

You can also deploy from a clean checkout of the reviewed revision using a locally authenticated Wrangler session and a securely provided `LAB_WIKI_MCP_TOKEN`.

```sh
cd mcp/cloudflare
npm ci
npm run build
npm test
npm run deploy
```

## Connect from another project

Set `LAB_WIKI_MCP_TOKEN` in the Codex process environment using your approved secret manager. Register the actual Worker URL once.

```sh
codex mcp add lab-wiki-cloudflare \
  --url https://lab-literature-wiki-mcp.<workers-subdomain>.workers.dev/mcp \
  --bearer-token-env-var LAB_WIKI_MCP_TOKEN
```

Only distribute the MCP token to authorized readers. This deployment uses one read-only access token, so rerun the deployment with a replacement secret to revoke it for everyone. Test retrieval in a fresh Codex session before switching off any previous endpoint.
