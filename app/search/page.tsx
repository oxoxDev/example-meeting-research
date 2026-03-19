"use client";

import { useState } from "react";
import SearchInput from "@/components/search-input";
import ContextSources from "@/components/context-sources";
import { Loader2, BookOpen, Users, Calendar, Tag, Hash } from "lucide-react";

const EXAMPLE_QUERIES = [
  "What are transformers?",
  "Techniques for efficient LLM inference",
  "RLHF methods and alignment",
  "Vision-language models",
  "Scaling laws for neural networks",
];

interface PaperResult {
  title: string;
  authors: string;
  year: string | number;
  venue: string;
  topics: string[];
  score: number;
  abstract: string;
  documentId?: string;
}

interface EntityResult {
  name: string;
  type: string;
  description: string;
}

interface SearchResult {
  answer: string;
  papers: PaperResult[];
  entities: EntityResult[];
  context: {
    entities: number;
    relations: number;
    chunks: number;
  };
}

function ScoreBadge({ score }: { score: number }) {
  const pct = Math.round(score * 100);
  const color =
    pct >= 80
      ? "bg-green-100 text-green-800"
      : pct >= 50
        ? "bg-yellow-100 text-yellow-800"
        : "bg-gray-100 text-gray-700";
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${color}`}>
      {pct}% match
    </span>
  );
}

function PaperCard({ paper }: { paper: PaperResult }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-4 mb-3">
        <h3 className="text-base font-semibold text-gray-900 leading-snug">
          {paper.title}
        </h3>
        <ScoreBadge score={paper.score} />
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-gray-500 mb-4">
        {paper.authors && paper.authors !== "Unknown" && (
          <span className="flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" />
            {paper.authors}
          </span>
        )}
        {paper.year && (
          <span className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            {paper.year}
          </span>
        )}
        {paper.venue && (
          <span className="flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            {paper.venue}
          </span>
        )}
      </div>

      {paper.abstract && (
        <p className="text-sm text-gray-600 leading-relaxed mb-4 line-clamp-4">
          {paper.abstract}
        </p>
      )}

      {paper.topics && paper.topics.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {paper.topics.map((topic, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-700 rounded-md text-xs font-medium"
            >
              <Tag className="w-3 h-3" />
              {topic}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function EntityCard({ entity }: { entity: EntityResult }) {
  return (
    <div className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3">
      <div className="flex items-center gap-2 mb-1">
        <Hash className="w-3.5 h-3.5 text-gray-400" />
        <span className="font-medium text-sm text-gray-900">{entity.name}</span>
        <span className="text-xs text-gray-400 bg-gray-200 px-1.5 py-0.5 rounded">
          {entity.type}
        </span>
      </div>
      {entity.description && (
        <p className="text-xs text-gray-500 leading-relaxed ml-5.5 pl-0.5">
          {entity.description}
        </p>
      )}
    </div>
  );
}

export default function SearchPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (query: string) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const data = await res.json();
      if (data.success) {
        setResult(data);
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Paper Search</h1>
      <p className="text-gray-600 mb-6">
        Semantic search over the paper corpus using Neocortex <code className="bg-gray-100 px-1 rounded text-xs">queryMemory()</code>.
      </p>

      <SearchInput
        onSubmit={handleSearch}
        placeholder="What research topic are you interested in?"
        examples={EXAMPLE_QUERIES}
        loading={loading}
      />

      {loading && (
        <div className="flex items-center gap-2 mt-8 text-gray-500">
          <Loader2 className="w-5 h-5 animate-spin" />
          Searching papers...
        </div>
      )}

      {error && (
        <div className="mt-8 p-4 bg-red-50 border border-red-200 text-red-800 rounded-lg text-sm">
          {error}
        </div>
      )}

      {result && (
        <div className="mt-8 space-y-8">
          <ContextSources
            paperCount={result.context.chunks}
            entityCount={result.context.entities}
            relationCount={result.context.relations}
          />

          {/* Summary */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg px-5 py-4">
            <p className="text-sm text-blue-800 font-medium">{result.answer}</p>
          </div>

          {/* Papers */}
          {result.papers && result.papers.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Papers ({result.papers.length})
              </h2>
              <div className="space-y-4">
                {result.papers.map((paper, i) => (
                  <PaperCard key={i} paper={paper} />
                ))}
              </div>
            </div>
          )}

          {/* Entities */}
          {result.entities && result.entities.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Related Entities ({result.entities.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {result.entities.map((entity, i) => (
                  <EntityCard key={i} entity={entity} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
