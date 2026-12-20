import { timingSafeEqual } from "node:crypto";
import { Buffer } from "node:buffer";
import snapshot from "./.generated/snapshot.mjs";

const versions = ["2025-11-25", "2025-06-18", "2025-03-26"];
const repository = "https://github.com/Device-Research-Lab/Knowledge_repo_test";
const serverInfo = { name: "lab-wiki", version: "1.0.0" };
const readOnly = { readOnlyHint: true, openWorldHint: false };
const string = { type: "string", minLength: 1, maxLength: 512 };
const tokenPattern = /^[a-f0-9]{64}$/;
const definitions = [
  {
    name: "search_wiki",
    description: "Find lab literature wiki pages by title, topic, or text.",
    inputSchema: {
      type: "object", properties: { query: string, limit: { type: "integer", minimum: 1, maximum: 20 } },
      required: ["query"],
    },
    annotations: readOnly,
  },
  {
    name: "get_page",
    description: "Read a wiki Markdown page with its evidence links. Start at wiki/index.md.",
    inputSchema: { type: "object", properties: { path: string }, required: ["path"] },
    annotations: readOnly,
  },
  {
    name: "get_source",
    description: "Look up a source by its filename stem, DOI, DOI URL, or arXiv ID.",
    inputSchema: { type: "object", properties: { identifier: string }, required: ["identifier"] },
    annotations: readOnly,
  },
];

const pages = new Map(Object.entries(snapshot.pages).map(([path, markdown]) => [
  path,
  { markdown, title: markdown.match(/^title: *(.+)$/m)?.[1].replace(/^["']|["']$/g, "") ?? path },
]));
const sources = new Map();
for (const [path, record] of Object.entries(snapshot.sources)) {
  const source = { path, url: link(path), record };
  sources.set(path.slice("sources/".length, -".json".length), source);
  sources.set(canonical(record.identifier), source);
}

function link(path) {
  return `${repository}/blob/${snapshot.commit}/${path}`;
}

function canonical(value) {
  const key = value.trim().toLowerCase()
    .replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:|https?:\/\/arxiv\.org\/abs\/|arxiv:)/, "")
    .trim();
  return key.replace(/^(\d{4}\.\d{4,5})v\d+$/, "$1");
}

function search(query, limit) {
  const terms = [...new Set(query.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])];
  const score = (text) => terms.filter((term) => text.toLowerCase().includes(term)).length;
  return [...pages].map(([path, { title, markdown }]) => ({
    path, title, markdown, rank: 3 * score(`${title} ${path}`) + score(markdown),
  })).filter(({ rank }) => rank > 0)
    .sort((left, right) => right.rank - left.rank || left.path.localeCompare(right.path))
    .slice(0, limit).map(({ path, title, markdown }) => {
      const line = markdown.split("\n").reduce((best, current) => score(current) > score(best) ? current : best, "");
      return { path, title, url: link(path), excerpt: line.slice(0, 350) };
    });
}

function toolCall({ name, arguments: args = {} } = {}) {
  try {
    const field = { search_wiki: "query", get_page: "path", get_source: "identifier" };
    if (!Object.hasOwn(field, name)) throw new Error("Unknown tool.");
    const input = args?.[field[name]];
    if (typeof input !== "string" || !input.trim() || input.length > string.maxLength) {
      throw new Error(`Pass a nonempty ${field[name]} of at most ${string.maxLength} characters.`);
    }

    let result;
    switch (name) {
      case "search_wiki": {
        const limit = args.limit ?? 5;
        if (!Number.isInteger(limit) || limit < 1 || limit > 20) throw new Error("Use a limit from 1 to 20.");
        result = search(input, limit);
        break;
      }
      case "get_page": {
        const path = input.startsWith("wiki/") ? input : `wiki/${input}`;
        if (!pages.has(path)) throw new Error("Wiki page not found.");
        result = { path, url: link(path), ...pages.get(path) };
        break;
      }
      case "get_source":
        result = sources.get(canonical(input));
        if (!result) throw new Error("Source record not found.");
        break;
    }
    const data = { revision: snapshot.commit, result };
    return { content: [{ type: "text", text: JSON.stringify(data) }], structuredContent: data };
  } catch (error) {
    return { isError: true, content: [{ type: "text", text: error.message }] };
  }
}

function reply(payload, status = 200) {
  return Response.json(payload, { status, headers: { "Cache-Control": "no-store" } });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/mcp") return new Response("Not found", { status: 404 });
    const token = env.LAB_WIKI_MCP_TOKEN;
    if (!configured(token)) {
      return new Response("Service unavailable", { status: 503, headers: { "Cache-Control": "no-store" } });
    }
    if (!validSharedToken(request, token)) {
      return new Response("Unauthorized", {
        status: 401, headers: { "WWW-Authenticate": "Bearer", "Cache-Control": "no-store" },
      });
    }
    return handleWiki(request);
  },
};

function configured(token) {
  return typeof token === "string" && tokenPattern.test(token);
}

export function validSharedToken(request, token) {
  if (!configured(token)) return false;
  const supplied = request.headers.get("Authorization")?.match(/^Bearer ([a-f0-9]{64})$/i)?.[1];
  return !!supplied && timingSafeEqual(Buffer.from(supplied), Buffer.from(token));
}

export async function handleWiki(request) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return new Response("Forbidden", { status: 403 });
    if (request.method !== "POST") return new Response(null, { status: 405, headers: { Allow: "POST" } });

    let rpc;
    try {
      rpc = await request.json();
    } catch {
      return reply({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, 400);
    }
    const envelope = { jsonrpc: "2.0", id: rpc?.id ?? null };
    if (rpc?.jsonrpc !== "2.0" || typeof rpc.method !== "string") {
      return reply({ ...envelope, error: { code: -32600, message: "Invalid request" } }, 400);
    }
    if (!Object.hasOwn(rpc, "id")) return new Response(null, { status: 202 });

    let result;
    switch (rpc.method) {
      case "initialize": {
        const requested = rpc.params?.protocolVersion;
        result = {
          protocolVersion: versions.includes(requested) ? requested : versions[0],
          capabilities: { tools: {} },
          serverInfo,
        };
        break;
      }
      case "ping":
        result = {};
        break;
      case "tools/list":
        result = { tools: definitions };
        break;
      case "tools/call":
        result = toolCall(rpc.params ?? {});
        break;
      default:
        return reply({ ...envelope, error: { code: -32601, message: "Method not found" } });
    }
    return reply({ ...envelope, result });
}
