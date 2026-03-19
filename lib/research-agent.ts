import { getClient } from "./client";
import { PAPER_CORPUS, READING_HISTORY } from "./namespaces";

export interface PaperResult {
  title: string;
  authors: string;
  year: string | number;
  venue: string;
  topics: string[];
  score: number;
  abstract: string;
  documentId?: string;
}

export interface EntityResult {
  name: string;
  type: string;
  description: string;
}

export interface ResearchResponse {
  answer: string;
  papers: PaperResult[];
  entities: EntityResult[];
  paperContext: {
    entities: number;
    relations: number;
    chunks: number;
    llmContextMessage?: string;
  };
  readingContext: {
    entities: number;
    relations: number;
    chunks: number;
  } | null;
}

function extractPapers(chunks: Array<Record<string, unknown>>): PaperResult[] {
  return chunks.map((chunk) => {
    const meta = (chunk.metadata || {}) as Record<string, unknown>;
    const content = (chunk.content as string) || "";
    return {
      title: (meta.title as string) || "Untitled",
      authors: (meta.authors as string) || "Unknown",
      year: (meta.year as string | number) || "",
      venue: (meta.venue as string) || "",
      topics: (meta.topics as string[]) || [],
      score: typeof chunk.score === "number" ? chunk.score : 0,
      abstract: content.split("\n\nAuthors:")[0] || content,
      documentId: (meta.document_id as string) || undefined,
    };
  });
}

function extractEntities(entities: Array<Record<string, unknown>>): EntityResult[] {
  return entities.slice(0, 8).map((e) => ({
    name: (e.name as string) || "",
    type: (e.type as string) || "",
    description: (e.description as string) || "",
  }));
}

export async function generateResearchResponse(
  query: string,
  opts?: { includeReadingHistory?: boolean; maxChunks?: number }
): Promise<ResearchResponse> {
  const client = getClient();

  // Query papers from corpus via semantic search
  const papersRes = await client.queryMemory({
    query,
    namespace: PAPER_CORPUS,
    maxChunks: opts?.maxChunks ?? 10,
  });

  const paperCtx = papersRes.data.context;
  const paperLlmContext = papersRes.data.llmContextMessage || "";
  const chunks = (paperCtx?.chunks || []) as Array<Record<string, unknown>>;
  const entities = (paperCtx?.entities || []) as Array<Record<string, unknown>>;

  // Optionally recall reading history
  let readingCtx: typeof paperCtx | null = null;
  if (opts?.includeReadingHistory) {
    try {
      const readingRes = await client.recallMemory({
        namespace: READING_HISTORY,
        maxChunks: 5,
      });
      readingCtx = readingRes.data.context || null;
    } catch {
      readingCtx = null;
    }
  }

  const papers = extractPapers(chunks);
  const entityResults = extractEntities(entities);
  const answer = papers.length > 0
    ? `Found ${papers.length} relevant paper${papers.length > 1 ? "s" : ""}`
    : `No papers found matching "${query}". Try seeding the paper corpus first.`;

  return {
    answer,
    papers,
    entities: entityResults,
    paperContext: {
      entities: paperCtx?.entities?.length ?? 0,
      relations: paperCtx?.relations?.length ?? 0,
      chunks: paperCtx?.chunks?.length ?? 0,
      llmContextMessage: paperLlmContext,
    },
    readingContext: readingCtx
      ? {
          entities: readingCtx.entities?.length ?? 0,
          relations: readingCtx.relations?.length ?? 0,
          chunks: readingCtx.chunks?.length ?? 0,
        }
      : null,
  };
}
