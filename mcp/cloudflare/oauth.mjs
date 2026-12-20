import { OAuthResourceServer, insufficientScope } from "@cloudflare/workers-oauth-provider";
import { handleWiki } from "./worker.mjs";

const resource = "https://lab-literature-wiki-mcp.drlab-mit.workers.dev/mcp";
const issuer = "https://drl-mcp-auth-1504794036.drlab-mit.workers.dev";
export default new OAuthResourceServer({
  resourceMetadata: {resource, authorization_servers:[issuer]},
  requiredScopes: ["wiki:read"],
  validateToken: env => (audience, token) => env.AUTH_SERVER.validateToken(audience, token),
  handler: {
    fetch(request, env, ctx) {
      if (!ctx.auth.scope.includes("wiki:read")) return insufficientScope(ctx.auth, ["wiki:read"]);
      return handleWiki(request);
    },
  },
});
