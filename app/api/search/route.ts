import { NextRequest, NextResponse } from "next/server";
import { generateResearchResponse } from "@/lib/research-agent";

export async function POST(req: NextRequest) {
  try {
    const { query, maxChunks } = await req.json();
    if (!query || typeof query !== "string") {
      return NextResponse.json(
        { success: false, error: "query is required" },
        { status: 400 }
      );
    }

    const result = await generateResearchResponse(query, { maxChunks });
    return NextResponse.json({
      success: true,
      answer: result.answer,
      papers: result.papers,
      entities: result.entities,
      context: result.paperContext,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
