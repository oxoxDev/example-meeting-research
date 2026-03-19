"use client";

import { useState } from "react";
import SearchInput from "@/components/search-input";
import ContextSources from "@/components/context-sources";
import {
  Loader2,
  ThumbsUp,
  CheckCircle,
  BookOpen,
  Users,
  Calendar,
  Tag,
  Hash,
  FileText,
} from "lucide-react";
import papers from "@/data/papers.json";

const EXAMPLE_QUERIES = [
  "How has the attention mechanism evolved since 2017?",
  "What approaches exist for aligning LLMs with human preferences?",
  "Survey of efficient inference techniques for large language models",
  "How have diffusion models changed image generation?",
  "The role of scaling laws in modern AI research",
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

interface ReviewResult {
  answer: string;
  papers: PaperResult[];
  entities: EntityResult[];
  context: {
    entities: number;
    relations: number;
    chunks: number;
  };
  readingContext: {
    entities: number;
    relations: number;
    chunks: number;
  } | null;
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
      {pct}% relevance
    </span>
  );
}

function ReviewPaperCard({ paper, index }: { paper: PaperResult; index: number }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex items-start gap-3">
          <span className="flex-shrink-0 w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center mt-0.5">
            {index + 1}
          </span>
          <h3 className="text-base font-semibold text-gray-900 leading-snug">
            {paper.title}
          </h3>
        </div>
        <ScoreBadge score={paper.score} />
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-gray-500 mb-4 ml-10">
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
        <p className="text-sm text-gray-600 leading-relaxed mb-4 ml-10 line-clamp-3">
          {paper.abstract}
        </p>
      )}

      {paper.topics && paper.topics.length > 0 && (
        <div className="flex flex-wrap gap-2 ml-10">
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
        <p className="text-xs text-gray-500 leading-relaxed pl-6">
          {entity.description}
        </p>
      )}
    </div>
  );
}

export default function LiteratureReviewPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ReviewResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reinforced, setReinforced] = useState<Set<string>>(new Set());
  const [reinforcing, setReinforcing] = useState<string | null>(null);

  const handleSearch = async (query: string) => {
    setLoading(true);
    setError(null);
    setResult(null);
    setReinforced(new Set());
    try {
      const res = await fetch("/api/literature-review", {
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

  const handleReinforce = async (paperKey: string) => {
    setReinforcing(paperKey);
    try {
      const res = await fetch("/api/literature-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reinforceKey: paperKey }),
      });
      const data = await res.json();
      if (data.success) {
        setReinforced((prev) => new Set(prev).add(paperKey));
      }
    } finally {
      setReinforcing(null);
    }
  };

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Literature Review</h1>
      <p className="text-gray-600 mb-6">
        Ask a research question and get relevant papers from the corpus. Mark papers as relevant to
        reinforce them via re-ingestion.
      </p>

      <SearchInput
        onSubmit={handleSearch}
        placeholder="Enter your research question..."
        examples={EXAMPLE_QUERIES}
        loading={loading}
      />

      {loading && (
        <div className="flex items-center gap-2 mt-8 text-gray-500">
          <Loader2 className="w-5 h-5 animate-spin" />
          Searching for relevant literature...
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
          <div className="bg-indigo-50 border border-indigo-200 rounded-lg px-5 py-4">
            <div className="flex items-center gap-2 mb-1">
              <FileText className="w-4 h-4 text-indigo-600" />
              <span className="text-sm font-semibold text-indigo-800">Review Summary</span>
            </div>
            <p className="text-sm text-indigo-700">{result.answer}</p>
            {result.readingContext && (
              <p className="text-xs text-indigo-500 mt-2">
                Reading history: {result.readingContext.chunks} chunks, {result.readingContext.entities} entities
              </p>
            )}
          </div>

          {/* Retrieved Papers */}
          {result.papers && result.papers.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Relevant Papers ({result.papers.length})
              </h2>
              <div className="space-y-4">
                {result.papers.map((paper, i) => (
                  <ReviewPaperCard key={i} paper={paper} index={i} />
                ))}
              </div>
            </div>
          )}

          {/* Entities */}
          {result.entities && result.entities.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Key Concepts ({result.entities.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {result.entities.map((entity, i) => (
                  <EntityCard key={i} entity={entity} />
                ))}
              </div>
            </div>
          )}

          {/* Reinforce Papers */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Reinforce Papers</h2>
            <p className="text-sm text-gray-500 mb-4">
              Mark papers as relevant to boost their importance in future queries (re-ingestion with fresh timestamp).
            </p>
            <div className="space-y-3">
              {papers.map((paper) => {
                const isReinforced = reinforced.has(paper.key);
                return (
                  <div
                    key={paper.key}
                    className="flex items-center justify-between bg-white border border-gray-200 rounded-xl px-5 py-4"
                  >
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{paper.title}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {paper.metadata.authors} &middot; {paper.metadata.year}
                      </p>
                    </div>
                    <button
                      onClick={() => handleReinforce(paper.key)}
                      disabled={isReinforced || reinforcing === paper.key}
                      className={`flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg transition-colors shrink-0 ${
                        isReinforced
                          ? "bg-green-100 text-green-700"
                          : "bg-purple-100 text-purple-700 hover:bg-purple-200"
                      } disabled:opacity-50`}
                    >
                      {isReinforced ? (
                        <>
                          <CheckCircle className="w-3.5 h-3.5" /> Reinforced
                        </>
                      ) : reinforcing === paper.key ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <>
                          <ThumbsUp className="w-3.5 h-3.5" /> Mark as relevant
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
