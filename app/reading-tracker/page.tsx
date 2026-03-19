"use client";

import { useState, useEffect, useCallback } from "react";
import papers from "@/data/papers.json";
import { BookOpen, Check, Loader2, MessageSquare, Clock, BarChart3 } from "lucide-react";

interface MemoryItemRecalled {
  type: string;
  id: string;
  content: string;
  score: number;
  retention: number;
  last_accessed_at?: string;
  access_count: number;
  stability_days: number;
}

export default function ReadingTrackerPage() {
  const [readPapers, setReadPapers] = useState<Set<string>>(new Set());
  const [history, setHistory] = useState<MemoryItemRecalled[]>([]);
  const [markingRead, setMarkingRead] = useState<string | null>(null);
  const [noteText, setNoteText] = useState<Record<string, string>>({});
  const [addingNote, setAddingNote] = useState<string | null>(null);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const fetchHistory = useCallback(async () => {
    try {
      const res = await fetch("/api/reading-tracker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "get-history" }),
      });
      const data = await res.json();
      if (data.success) {
        setHistory(data.items || []);
        const readKeys = new Set<string>();
        for (const item of (data.items || []) as MemoryItemRecalled[]) {
          // Extract paper key from content like 'Marked "Title" as read'
          if (item.content?.includes("as read")) {
            // Try to match from the id which contains the paper key
            const match = item.id?.match(/read-(.+)/);
            if (match) readKeys.add(match[1]);
          }
        }
        setReadPapers(readKeys);
      }
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const handleMarkRead = async (paperKey: string, paperTitle: string) => {
    setMarkingRead(paperKey);
    try {
      await fetch("/api/reading-tracker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "mark-read", paperKey, paperTitle }),
      });
      setReadPapers((prev) => new Set(prev).add(paperKey));
      fetchHistory();
    } finally {
      setMarkingRead(null);
    }
  };

  const handleAddNote = async (paperKey: string, paperTitle: string) => {
    const note = noteText[paperKey];
    if (!note?.trim()) return;
    setAddingNote(paperKey);
    try {
      await fetch("/api/reading-tracker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "add-note", paperKey, paperTitle, note }),
      });
      setNoteText((prev) => ({ ...prev, [paperKey]: "" }));
      fetchHistory();
    } finally {
      setAddingNote(null);
    }
  };

  return (
    <div className="max-w-6xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Reading Tracker</h1>
      <p className="text-gray-600 mb-6">
        Track papers you&apos;ve read and add annotations. Uses{" "}
        <code className="bg-gray-100 px-1 rounded text-xs">insertMemory()</code> to store and{" "}
        <code className="bg-gray-100 px-1 rounded text-xs">recallMemories()</code> for Ebbinghaus retention scores.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Paper list */}
        <div className="lg:col-span-2 space-y-3">
          <h2 className="font-semibold text-gray-900">All Papers ({papers.length})</h2>
          {papers.map((paper) => {
            const isRead = readPapers.has(paper.key);
            return (
              <div
                key={paper.key}
                className={`bg-white border rounded-lg p-4 ${
                  isRead ? "border-green-200" : "border-gray-200"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium text-gray-900 text-sm">{paper.title}</h3>
                      {isRead && (
                        <span className="px-2 py-0.5 text-xs rounded-full bg-green-100 text-green-700">
                          Read
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {paper.metadata.authors} &middot; {paper.metadata.year}
                    </p>
                  </div>
                  {!isRead && (
                    <button
                      onClick={() => handleMarkRead(paper.key, paper.title)}
                      disabled={markingRead === paper.key}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 disabled:opacity-50 shrink-0"
                    >
                      {markingRead === paper.key ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Check className="w-3.5 h-3.5" />
                      )}
                      Mark as read
                    </button>
                  )}
                </div>

                {isRead && (
                  <div className="mt-3 flex gap-2">
                    <input
                      type="text"
                      value={noteText[paper.key] || ""}
                      onChange={(e) =>
                        setNoteText((prev) => ({ ...prev, [paper.key]: e.target.value }))
                      }
                      placeholder="Add a note..."
                      className="flex-1 px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:ring-1 focus:ring-purple-500 outline-none"
                    />
                    <button
                      onClick={() => handleAddNote(paper.key, paper.title)}
                      disabled={addingNote === paper.key || !noteText[paper.key]?.trim()}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50"
                    >
                      {addingNote === paper.key ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <MessageSquare className="w-3.5 h-3.5" />
                      )}
                      Add note
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Right: Reading history with Ebbinghaus retention */}
        <div>
          <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            Reading History
          </h2>

          {loadingHistory ? (
            <div className="flex items-center gap-2 text-gray-500 text-sm">
              <Loader2 className="w-4 h-4 animate-spin" />
              Loading...
            </div>
          ) : history.length === 0 ? (
            <p className="text-sm text-gray-500">No reading history yet. Mark some papers as read!</p>
          ) : (
            <div className="space-y-2">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-gray-200 rounded-lg p-3 text-sm"
                >
                  <p className="text-gray-900 text-xs">{item.content}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                    <span className="flex items-center gap-1">
                      <BarChart3 className="w-3 h-3" />
                      Retention: {Math.round(item.retention * 100)}%
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Views: {item.access_count}
                    </span>
                  </div>
                  {item.stability_days > 0 && (
                    <p className="text-xs text-gray-400 mt-1">
                      Stability: {item.stability_days.toFixed(1)} days
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
