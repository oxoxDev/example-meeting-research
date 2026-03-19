import { NextRequest, NextResponse } from "next/server";
import { generateResearchResponse } from "@/lib/research-agent";
import { getClient } from "@/lib/client";
import { PAPER_CORPUS } from "@/lib/namespaces";

export async function POST(req: NextRequest) {
  try {
    const { query, reinforceKey } = await req.json();

    // Handle reinforcement: re-ingest a paper with fresh timestamp
    if (reinforceKey) {
      const client = getClient();
      // Re-query to get the paper's content, then re-insert with fresh updatedAt
      const queryRes = await client.queryMemory({
        query: reinforceKey,
        namespace: PAPER_CORPUS,
        maxChunks: 1,
      });

      const chunks = queryRes.data.context?.chunks || [];
      if (chunks.length > 0) {
        const chunk = chunks[0];
        await client.insertMemory({
          title: (chunk as Record<string, unknown>).title as string || reinforceKey,
          content: (chunk as Record<string, unknown>).content as string || "",
          namespace: PAPER_CORPUS,
          metadata: {
            reinforced: true,
            reinforcedAt: new Date().toISOString(),
          },
          documentId: reinforceKey,
          updatedAt: Date.now(),
        });
        return NextResponse.json({ success: true, reinforced: true, key: reinforceKey });
      }

      // Fallback: just re-insert with the key as content
      await client.insertMemory({
        title: reinforceKey,
        content: `Reinforced paper: ${reinforceKey}`,
        namespace: PAPER_CORPUS,
        metadata: { reinforced: true, reinforcedAt: new Date().toISOString() },
        documentId: reinforceKey,
        updatedAt: Date.now(),
      });
      return NextResponse.json({ success: true, reinforced: true, key: reinforceKey });
    }

    if (!query || typeof query !== "string") {
      return NextResponse.json(
        { success: false, error: "query is required" },
        { status: 400 }
      );
    }

    const result = await generateResearchResponse(query, {
      includeReadingHistory: true,
    });

    return NextResponse.json({
      success: true,
      answer: result.answer,
      papers: result.papers,
      entities: result.entities,
      context: result.paperContext,
      readingContext: result.readingContext,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
