# Lab wiki MCP on Cloudflare Workers

The [DRL authorization service](https://github.com/Device-Research-Lab/drl_mcp_auth) checks active GitHub membership in Device-Research-Lab. The wiki accepts OAuth access tokens for its own URL with the wiki:read scope. No reader secrets are needed on this Worker or client.

## Connect

Use the following in Codex. If the first command starts sign-in, complete it and skip the second. For an existing OAuth connection, reuse the alias.

```sh
codex mcp add lab-wiki-oauth --url https://lab-literature-wiki-mcp.drlab-mit.workers.dev/mcp
codex mcp login lab-wiki-oauth
```

For Claude Code, run the following and authenticate through `/mcp`.

```sh
claude mcp add --scope user --transport http lab-wiki-oauth https://lab-literature-wiki-mcp.drlab-mit.workers.dev/mcp
```

Check the client and return destination on the consent screen before authorizing GitHub. In a fresh session look for search_wiki, get_page and get_source. Search for throughput and compare the returned revision with the deployed commit.

## Deploy

Keep the existing account, Worker name and workers.dev hostname. The AUTH_SERVER service binding targets drl-mcp-auth-1504794036 in the same account. Deploy that service first. Give trusted deployment workflows access to CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN with Workers Scripts Edit for that account. GitHub credentials stay on the authorization service.

After review, run **Actions → Deploy wiki MCP to Cloudflare → Run workflow** on the default branch. It validates the wiki, builds the tracked Markdown and source JSON snapshot and tests the Worker before deployment. Confirm an anonymous request receives a 401 challenge and repeat the signed-in search. Only roll back to OAuth-only versions.

For local verification from this directory run `npm ci`, `npm run build` and `npm test` with Node 24. For both Workers together see the auth repository's integration test instructions.
