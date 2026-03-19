import { AlphahumanMemoryClient } from "@tinyhumansai/neocortex";

let client: AlphahumanMemoryClient | null = null;

export function getClient(): AlphahumanMemoryClient {
  if (!client) {
    const token = process.env.NEOCORTEX_TOKEN;
    if (!token) {
      throw new Error(
        "NEOCORTEX_TOKEN is not set. Copy .env.local.example to .env.local and fill in your token."
      );
    }
    client = new AlphahumanMemoryClient({ token });
  }
  return client;
}
