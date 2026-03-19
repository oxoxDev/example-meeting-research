import { NextRequest, NextResponse } from "next/server";
import { getClient } from "@/lib/client";
import { READING_HISTORY } from "@/lib/namespaces";

export async function POST(req: NextRequest) {
  try {
    const { action, paperKey, paperTitle, note } = await req.json();
    const client = getClient();

    if (action === "mark-read") {
      await client.insertMemory({
        title: `Read: ${paperTitle}`,
        content: `Marked "${paperTitle}" as read`,
        namespace: READING_HISTORY,
        documentId: `read-${paperKey}`,
        metadata: {
          paperKey,
          paperTitle,
          readAt: new Date().toISOString(),
          type: "read-marker",
        },
      });
      return NextResponse.json({ success: true, action: "marked-read" });
    }

    if (action === "add-note") {
      const noteId = `note-${paperKey}-${Date.now()}`;
      await client.insertMemory({
        title: `Note on: ${paperTitle}`,
        content: `Note on "${paperTitle}": ${note}`,
        namespace: READING_HISTORY,
        documentId: noteId,
        metadata: {
          paperKey,
          paperTitle,
          type: "note",
          createdAt: new Date().toISOString(),
        },
      });
      return NextResponse.json({ success: true, action: "note-added", key: noteId });
    }

    if (action === "get-history") {
      const result = await client.recallMemories({
        namespace: READING_HISTORY,
        topK: 50,
      });
      return NextResponse.json({
        success: true,
        items: result.data.memories,
        count: result.data.memories.length,
      });
    }

    return NextResponse.json(
      { success: false, error: "Unknown action" },
      { status: 400 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
