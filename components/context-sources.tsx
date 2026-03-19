"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, Database } from "lucide-react";

interface ContextSourcesProps {
  paperCount: number;
  entityCount?: number;
  relationCount?: number;
  readingCount?: number;
}

export default function ContextSources({
  paperCount,
  entityCount,
  relationCount,
  readingCount,
}: ContextSourcesProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border border-gray-200 rounded-lg bg-gray-50">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
      >
        {open ? (
          <ChevronDown className="w-4 h-4" />
        ) : (
          <ChevronRight className="w-4 h-4" />
        )}
        <Database className="w-4 h-4" />
        Context Sources
      </button>

      {open && (
        <div className="px-4 pb-3 space-y-1 text-sm">
          <div className="flex justify-between text-gray-600">
            <span>Chunks retrieved</span>
            <span className="font-mono">{paperCount}</span>
          </div>
          {entityCount != null && (
            <div className="flex justify-between text-gray-600">
              <span>Entities</span>
              <span className="font-mono">{entityCount}</span>
            </div>
          )}
          {relationCount != null && (
            <div className="flex justify-between text-gray-600">
              <span>Relations</span>
              <span className="font-mono">{relationCount}</span>
            </div>
          )}
          {readingCount != null && (
            <div className="flex justify-between text-gray-600">
              <span>Reading History</span>
              <span className="font-mono">{readingCount} items</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
