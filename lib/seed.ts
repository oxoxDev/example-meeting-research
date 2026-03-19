import { getClient } from "./client";
import { PAPER_CORPUS, READING_HISTORY } from "./namespaces";
import papers from "@/data/papers.json";

export interface Paper {
  key: string;
  title: string;
  content: string;
  metadata: {
    authors: string;
    year: number;
    venue: string;
    topics: string[];
    arxiv_id: string;
    citation_count: number;
  };
}

export function getPapers(): Paper[] {
  return papers as Paper[];
}

export async function seedPapers(): Promise<{ ingested: number; errors: number }> {
  const client = getClient();
  const allPapers = getPapers();
  let ingested = 0;
  let errors = 0;

  for (const p of allPapers) {
    try {
      await client.insertMemory({
        title: p.title,
        content: `${p.content}\n\nAuthors: ${p.metadata.authors}\nYear: ${p.metadata.year}\nVenue: ${p.metadata.venue}\nTopics: ${p.metadata.topics.join(", ")}`,
        namespace: PAPER_CORPUS,
        metadata: p.metadata as unknown as Record<string, unknown>,
        documentId: p.key,
      });
      ingested++;
    } catch {
      errors++;
    }
  }

  return { ingested, errors };
}

export async function clearAll(): Promise<{
  paperCorpus: number;
  readingHistory: number;
}> {
  const client = getClient();

  const results = await Promise.allSettled([
    client.deleteMemory({ namespace: PAPER_CORPUS }),
    client.deleteMemory({ namespace: READING_HISTORY }),
  ]);

  const getDeleted = (r: PromiseSettledResult<Awaited<ReturnType<typeof client.deleteMemory>>>) =>
    r.status === "fulfilled" ? r.value.data.nodesDeleted : 0;

  return {
    paperCorpus: getDeleted(results[0]),
    readingHistory: getDeleted(results[1]),
  };
}
