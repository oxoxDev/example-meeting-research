"use client";

import { useState } from "react";
import { Database, Trash2, Loader2, CheckCircle, AlertCircle } from "lucide-react";
import papers from "@/data/papers.json";

export default function SeedPage() {
  const [seeding, setSeeding] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [result, setResult] = useState<{
    type: "seed" | "clear";
    success: boolean;
    message: string;
  } | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const handleSeed = async () => {
    setSeeding(true);
    setResult(null);
    try {
      const res = await fetch("/api/seed", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setResult({
          type: "seed",
          success: true,
          message: `Ingested ${data.data.ingested} papers, updated ${data.data.updated}, errors: ${data.data.errors}`,
        });
      } else {
        setResult({ type: "seed", success: false, message: data.error });
      }
    } catch (err) {
      setResult({ type: "seed", success: false, message: (err as Error).message });
    } finally {
      setSeeding(false);
    }
  };

  const handleClear = async () => {
    setClearing(true);
    setResult(null);
    try {
      const res = await fetch("/api/seed", { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        const d = data.data;
        setResult({
          type: "clear",
          success: true,
          message: `Cleared: paper-corpus (${d.paperCorpus}), reading-history (${d.readingHistory})`,
        });
      } else {
        setResult({ type: "clear", success: false, message: data.error });
      }
    } catch (err) {
      setResult({ type: "clear", success: false, message: (err as Error).message });
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Seed Data</h1>
      <p className="text-gray-600 mb-6">
        Load sample AI/ML research papers into Neocortex memory namespaces.
      </p>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <p className="text-sm text-gray-500">Papers in JSON</p>
          <p className="text-3xl font-bold text-purple-600">{papers.length}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <p className="text-sm text-gray-500">Target Namespace</p>
          <p className="text-lg font-mono text-gray-900">paper-corpus</p>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
        <h3 className="font-semibold text-gray-900 mb-2">Namespace Mapping</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500 border-b">
              <th className="py-1.5">Namespace</th>
              <th className="py-1.5">Contents</th>
              <th className="py-1.5">Source</th>
            </tr>
          </thead>
          <tbody className="text-gray-600">
            <tr className="border-b border-gray-100">
              <td className="py-1.5 font-mono text-xs">paper-corpus</td>
              <td className="py-1.5">Paper abstracts + metadata</td>
              <td className="py-1.5">papers.json seed</td>
            </tr>
            <tr>
              <td className="py-1.5 font-mono text-xs">reading-history</td>
              <td className="py-1.5">Read markers + user notes</td>
              <td className="py-1.5">Runtime</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="flex gap-3 mb-6">
        <button
          onClick={handleSeed}
          disabled={seeding}
          className="flex items-center gap-2 px-4 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50"
        >
          {seeding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
          {seeding ? "Seeding..." : "Seed All Data"}
        </button>
        <button
          onClick={handleClear}
          disabled={clearing}
          className="flex items-center gap-2 px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
        >
          {clearing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
          {clearing ? "Clearing..." : "Clear All Data"}
        </button>
      </div>

      {result && (
        <div
          className={`flex items-start gap-2 p-4 rounded-lg mb-6 ${
            result.success
              ? "bg-green-50 border border-green-200 text-green-800"
              : "bg-red-50 border border-red-200 text-red-800"
          }`}
        >
          {result.success ? (
            <CheckCircle className="w-5 h-5 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          )}
          <p className="text-sm">{result.message}</p>
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-lg">
        <button
          onClick={() => setShowPreview(!showPreview)}
          className="w-full text-left px-4 py-3 font-semibold text-gray-900 hover:bg-gray-50 rounded-lg"
        >
          {showPreview ? "Hide" : "Show"} Data Preview ({papers.length} papers)
        </button>
        {showPreview && (
          <pre className="px-4 pb-4 text-xs text-gray-600 overflow-auto max-h-96">
            {JSON.stringify(papers, null, 2)}
          </pre>
        )}
      </div>
    </div>
  );
}
