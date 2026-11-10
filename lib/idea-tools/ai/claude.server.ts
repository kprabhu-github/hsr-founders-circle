import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";
import { AudienceSchema, CompetitionSchema, IdeaValidationSchema, type AiToolInput, type AiToolKind, type AiToolOutput } from "./schemas";
import { systemPrompt, userPrompt } from "./prompts";

// Model and key come from the server environment only. Never prefix these with NEXT_PUBLIC_.
const DEFAULT_MODEL = "claude-opus-5-5";
const MAX_TOKENS = 16000;
const TIMEOUT_MS = 120_000;

export function isAiConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

let client: Anthropic | null = null;
function getClient(): Anthropic {
  client ??= new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, timeout: TIMEOUT_MS, maxRetries: 2 });
  return client;
}

export class AiToolError extends Error {
  constructor(message: string, readonly reason: "refused" | "unparsed" | "upstream") {
    super(message);
  }
}

const SCHEMAS = { "idea-validator": IdeaValidationSchema, "competition-analyzer": CompetitionSchema, "audience-finder": AudienceSchema } as const;

/**
 * One structured Claude call: system prompt (cached), tagged user content, zod-checked output.
 * Shared by the idea tools and the raise tools.
 */
export interface RunOptions {
  /** Thinking depth. Short grounded answers (the site assistant) run at "low". */
  effort?: "low" | "medium" | "high";
  maxTokens?: number;
}

export async function runStructured<S extends z.ZodType>(schema: S, system: string, user: string, options: RunOptions = {}): Promise<z.infer<S>> {
  let response;
  try {
    response = await getClient().beta.messages.parse({
      model: process.env.ANTHROPIC_MODEL || DEFAULT_MODEL,
      max_tokens: options.maxTokens ?? MAX_TOKENS,
      // On a safety decline the API re-runs the request on a fallback model in the same call.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: options.effort ?? "medium", format: betaZodOutputFormat(schema) },
      system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: user }],
    });
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) throw new AiToolError("The AI service is busy. Try again in a minute.", "upstream");
    if (error instanceof Anthropic.APIError) throw new AiToolError(`AI service error (${error.status ?? "network"}).`, "upstream");
    throw error;
  }

  if (response.stop_reason === "refusal") throw new AiToolError("The AI declined to work on this text.", "refused");
  if (response.stop_reason === "max_tokens") throw new AiToolError("The answer ran too long. Try shortening what you entered.", "unparsed");
  const parsed = response.parsed_output;
  if (!parsed) throw new AiToolError("The AI response could not be read.", "unparsed");
  return parsed as z.infer<S>;
}

export async function runAiTool(kind: AiToolKind, input: AiToolInput): Promise<AiToolOutput> {
  const data = await runStructured(SCHEMAS[kind], systemPrompt(kind), userPrompt(input));
  return { kind, data } as AiToolOutput;
}
