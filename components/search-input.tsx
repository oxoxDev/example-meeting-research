"use client";

import { useState } from "react";
import { Search, ChevronDown } from "lucide-react";

interface SearchInputProps {
  onSubmit: (query: string) => void;
  placeholder?: string;
  examples?: string[];
  loading?: boolean;
}

export default function SearchInput({
  onSubmit,
  placeholder = "Enter your query...",
  examples = [],
  loading = false,
}: SearchInputProps) {
  const [query, setQuery] = useState("");
  const [showExamples, setShowExamples] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) onSubmit(query.trim());
  };

  const handleExample = (example: string) => {
    setQuery(example);
    setShowExamples(false);
    onSubmit(example);
  };

  return (
    <div className="relative">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className="w-full px-4 py-2.5 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
            disabled={loading}
          />
          {examples.length > 0 && (
            <button
              type="button"
              onClick={() => setShowExamples(!showExamples)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          )}
        </div>
        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="px-4 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <Search className="w-4 h-4" />
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      {showExamples && examples.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
          <p className="px-3 py-2 text-xs text-gray-500 border-b">Example queries</p>
          {examples.map((example) => (
            <button
              key={example}
              onClick={() => handleExample(example)}
              className="block w-full text-left px-3 py-2 text-sm hover:bg-purple-50 text-gray-700"
            >
              {example}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
