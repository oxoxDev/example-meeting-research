import { Brain, Database, Search, BookOpen, CheckSquare } from "lucide-react";

export default function Home() {
  return (
    <div className="max-w-4xl">
      <div className="flex items-center gap-3 mb-6">
        <Brain className="w-8 h-8 text-purple-600" />
        <h1 className="text-3xl font-bold text-gray-900">Research Paper Assistant</h1>
      </div>

      <p className="text-gray-600 text-lg mb-8">
        An AI-powered research assistant that helps you find papers, generate literature reviews,
        and track reading progress — all powered by{" "}
        <span className="font-semibold text-purple-600">Neocortex Memory SDK</span>.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {[
          {
            icon: Database,
            title: "Seed Data",
            desc: "Ingest ~25 landmark AI/ML paper abstracts into memory",
            href: "/seed",
          },
          {
            icon: Search,
            title: "Paper Search",
            desc: "Semantic search over the paper corpus with LLM synthesis",
            href: "/search",
          },
          {
            icon: BookOpen,
            title: "Literature Review",
            desc: "Generate cited literature summaries for research questions",
            href: "/literature-review",
          },
          {
            icon: CheckSquare,
            title: "Reading Tracker",
            desc: "Track papers you've read and add personal annotations",
            href: "/reading-tracker",
          },
        ].map(({ icon: Icon, title, desc, href }) => (
          <a
            key={href}
            href={href}
            className="border border-gray-200 rounded-lg p-4 bg-white hover:border-purple-300 hover:shadow-md transition-all"
          >
            <div className="flex items-center gap-2 mb-2">
              <Icon className="w-5 h-5 text-purple-600" />
              <h3 className="font-semibold text-gray-900">{title}</h3>
            </div>
            <p className="text-sm text-gray-600">{desc}</p>
          </a>
        ))}
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h2 className="font-semibold text-gray-900 mb-3">Getting Started</h2>
        <ol className="list-decimal list-inside space-y-2 text-sm text-gray-600">
          <li>
            Copy <code className="bg-gray-100 px-1 rounded">.env.local.example</code> to{" "}
            <code className="bg-gray-100 px-1 rounded">.env.local</code> and fill in your API keys
          </li>
          <li>
            Go to <a href="/seed" className="text-purple-600 hover:underline">Seed Data</a> and
            click &quot;Seed All Data&quot; to ingest papers
          </li>
          <li>Try searching, generating reviews, or tracking reads</li>
        </ol>

        <h3 className="font-semibold text-gray-900 mt-4 mb-2">SDK Methods Used</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500 border-b">
              <th className="py-1">Method</th>
              <th className="py-1">Use Case</th>
            </tr>
          </thead>
          <tbody className="text-gray-600">
            <tr className="border-b border-gray-100">
              <td className="py-1 font-mono text-xs">ingestMemory()</td>
              <td className="py-1">Seed papers, save read markers</td>
            </tr>
            <tr className="border-b border-gray-100">
              <td className="py-1 font-mono text-xs">readMemory()</td>
              <td className="py-1">Retrieve papers, reading history</td>
            </tr>
            <tr>
              <td className="py-1 font-mono text-xs">deleteMemory()</td>
              <td className="py-1">Clear namespaces, remove individual items</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
