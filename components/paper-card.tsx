import { ExternalLink } from "lucide-react";

interface PaperCardProps {
  title: string;
  authors: string;
  year: number;
  venue: string;
  topics: string[];
  abstract: string;
  citationCount?: number;
  arxivId?: string;
  actions?: React.ReactNode;
}

export default function PaperCard({
  title,
  authors,
  year,
  venue,
  topics,
  abstract,
  citationCount,
  arxivId,
  actions,
}: PaperCardProps) {
  return (
    <div className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-gray-900">{title}</h3>
        {arxivId && (
          <a
            href={`https://arxiv.org/abs/${arxivId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-400 hover:text-purple-600 shrink-0"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        )}
      </div>

      <p className="text-sm text-gray-600 mt-1">
        {authors} &middot; {year} &middot; {venue}
      </p>

      <div className="flex flex-wrap gap-1.5 mt-2">
        {topics.map((topic) => (
          <span
            key={topic}
            className="px-2 py-0.5 text-xs rounded-full bg-purple-100 text-purple-700"
          >
            {topic}
          </span>
        ))}
      </div>

      <p className="text-sm text-gray-700 mt-3 line-clamp-3">{abstract}</p>

      {citationCount != null && (
        <p className="text-xs text-gray-400 mt-2">
          {citationCount.toLocaleString()} citations
        </p>
      )}

      {actions && <div className="mt-3 flex gap-2">{actions}</div>}
    </div>
  );
}
