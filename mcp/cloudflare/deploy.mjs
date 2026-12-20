import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const token = process.env.LAB_WIKI_MCP_TOKEN;
if (!/^[a-f0-9]{64}$/.test(token ?? "")) {
  throw new Error("Set LAB_WIKI_MCP_TOKEN to a 64-character lowercase hex secret before deploying.");
}

const temporary = mkdtempSync(join(tmpdir(), "lab-wiki-mcp-"));
try {
  const secretsPath = join(temporary, "secrets.json");
  writeFileSync(secretsPath, JSON.stringify({ LAB_WIKI_MCP_TOKEN: token }), { mode: 0o600 });
  execFileSync(process.execPath, [
    "node_modules/wrangler/bin/wrangler.js", "deploy", "--secrets-file", secretsPath,
  ], { stdio: "inherit" });
} finally {
  rmSync(temporary, { recursive: true, force: true });
}
