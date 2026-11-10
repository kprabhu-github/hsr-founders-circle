// OpenAPI 3.1 description of the public API, generated from API_ENDPOINTS so the docs
// can't drift from the list of routes.
import { API_BASE, API_ENDPOINTS } from "./api.ts";
import { SITE_NAME, SITE_URL } from "./site.ts";

const ENVELOPE = {
  type: "object",
  required: ["success", "data", "error"],
  properties: {
    success: { type: "boolean" },
    data: { description: "The result: an array for list endpoints, an object for single items, null on error." },
    error: { type: ["string", "null"] },
    meta: {
      type: "object",
      properties: { total: { type: "integer" }, page: { type: "integer" }, limit: { type: "integer" } },
    },
  },
} as const;

export function buildOpenApi(): Record<string, unknown> {
  const paths = Object.fromEntries(API_ENDPOINTS.map((e) => {
    const pathParams = [...e.path.matchAll(/\{(\w+)\}/g)].map((m) => ({ name: m[1], in: "path", required: true, schema: { type: "string" } }));
    const queryParams = (e.params ?? []).map((p) => ({
      name: p.name,
      in: "query",
      required: p.name === "q" && e.path === "/search",
      description: p.description,
      schema: p.values ? { type: "string", enum: p.values } : { type: "string" },
    }));
    const responses: Record<string, unknown> = {
      200: { description: "Success", content: { "application/json": { schema: { $ref: "#/components/schemas/Envelope" } } } },
    };
    if (queryParams.length) responses[400] = { description: "Invalid query parameters", content: { "application/json": { schema: { $ref: "#/components/schemas/Envelope" } } } };
    if (pathParams.length) responses[404] = { description: "Not found", content: { "application/json": { schema: { $ref: "#/components/schemas/Envelope" } } } };
    return [e.path, { get: { summary: e.summary, parameters: [...pathParams, ...queryParams], responses } }];
  }));

  return {
    openapi: "3.1.0",
    info: {
      title: `${SITE_NAME} public API`,
      version: "1.0.0",
      description: "Read-only access to public Founder Circle content: events, programs, Circles, the funding directory, blog posts and site search. No key needed. No member or personal data is available.",
    },
    servers: [{ url: `${SITE_URL}${API_BASE}` }],
    paths,
    components: { schemas: { Envelope: ENVELOPE } },
  };
}
