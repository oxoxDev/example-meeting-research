# Research Paper Assistant — Neocortex Memory SDK

An AI-powered research paper assistant that demonstrates the [Neocortex Memory SDK](https://www.npmjs.com/package/@tinyhumansai/neocortex) for TypeScript. Built with Next.js 14, it helps researchers find papers, generate literature reviews, and track reading progress.

## Quick Start

```bash
# Install dependencies
npm install

# Configure environment
cp .env.local.example .env.local
# Fill in NEOCORTEX_TOKEN

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and follow the getting started guide.

## API Keys

| Key | Where to get it | Required for |
|---|---|---|
| `NEOCORTEX_TOKEN` | [app.tinyhumans.ai](https://app.tinyhumans.ai) → Settings → API Keys | All pages |

## Architecture

```
Next.js 14 (App Router)
    │
    ├── app/api/*          API routes (thin wrappers around SDK)
    ├── lib/client.ts      Singleton AlphahumanMemoryClient
    ├── lib/seed.ts        Data ingestion from papers.json
    ├── lib/research-agent.ts  Multi-namespace recall + structured response
    │
    └── Neocortex Memory SDK (@tinyhumansai/neocortex)
        ├── paper-corpus       25 AI/ML paper abstracts
        └── reading-history    Read markers + user notes
```

## Use Cases

### 1. Seed Data (`/seed`)
Ingest ~25 landmark AI/ML paper abstracts into memory. View and preview the dataset.

### 2. Paper Search (`/search`)
Semantic search over the paper corpus. Papers are retrieved via `readMemory()` and displayed as structured cards with relevance scores.

### 3. Literature Review (`/literature-review`)
Ask a research question and get relevant papers with key concepts. Mark papers as "relevant" to reinforce them in memory (re-ingestion pattern).

### 4. Reading Tracker (`/reading-tracker`)
Track which papers you've read and add personal annotations. All stored in the `reading-history` namespace via `ingestMemory()`.

## Key Concepts

- **Namespace isolation**: Each use case has its own namespace, keeping data cleanly separated
- **Reinforcement via re-ingestion**: Marking a paper as "relevant" re-inserts it with a fresh timestamp, boosting its importance
- **No external DB**: All persistence is through Neocortex memory — that's the whole point of this demo
- **Server-side SDK calls**: API keys never exposed to the browser; all SDK calls happen in API routes

## SDK Methods Used

| Method | Usage |
|---|---|
| `ingestMemory()` | Seed papers, mark as read, save notes, reinforce papers |
| `readMemory()` | Retrieve papers for search, get reading history |
| `deleteMemory()` | Clear namespaces when resetting data |
