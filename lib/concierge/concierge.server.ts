import "server-only";
import { runStructured } from "../idea-tools/ai/claude.server.ts";
import { getCorpus, type Chunk } from "./corpus.ts";
import { CONCIERGE_SYSTEM, ConciergeSchema, buildConciergePrompt, cleanAnswer, resolveSources, type ConciergeAnswer, type ConciergeInput } from "./prompt.ts";
import { buildIndex, retrieve, type RetrievalIndex } from "./retrieve.ts";

export type { ConciergeAnswer };

let cachedIndex: { chunks: Chunk[]; index: RetrievalIndex } | null = null;

function getIndex(): RetrievalIndex {
  const chunks = getCorpus();
  if (cachedIndex?.chunks !== chunks) cachedIndex = { chunks, index: buildIndex(chunks) };
  return cachedIndex.index;
}

/** Retrieves public sections for the question (plus the last turn, for follow-ups) and asks Claude. */
export async function askConcierge(input: ConciergeInput): Promise<ConciergeAnswer> {
  const last = input.history.at(-1);
  const query = last ? `${input.question} ${last.question}` : input.question;
  const chunks = retrieve(getIndex(), query);
  const output = await runStructured(ConciergeSchema, CONCIERGE_SYSTEM, buildConciergePrompt(input, chunks), { effort: "low", maxTokens: 8000 });
  return {
    answer: cleanAnswer(output.answer),
    sources: resolveSources(output, chunks),
    followUps: [...new Set(output.followUps.map((f) => f.trim()).filter(Boolean))].slice(0, 3),
    needsPerson: output.needsPerson,
  };
}
