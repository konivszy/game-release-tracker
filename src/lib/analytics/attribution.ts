/**
 * Where a visit came from: UTM parameters and AI assistants (ChatGPT, Perplexity…).
 * Pure functions, tested in tests/attribution.test.ts; the browser wiring is in
 * src/components/analytics/analytics-provider.tsx.
 */

const AI_ASSISTANTS: { source: string; hosts: string[] }[] = [
  { source: "chatgpt", hosts: ["chatgpt.com", "chat.openai.com"] },
  { source: "perplexity", hosts: ["perplexity.ai"] },
  { source: "gemini", hosts: ["gemini.google.com", "bard.google.com"] },
  { source: "copilot", hosts: ["copilot.microsoft.com", "copilot.cloud.microsoft"] },
  { source: "claude", hosts: ["claude.ai"] },
  { source: "deepseek", hosts: ["chat.deepseek.com"] },
  { source: "grok", hosts: ["grok.com"] },
  { source: "meta-ai", hosts: ["meta.ai"] },
  { source: "mistral", hosts: ["chat.mistral.ai"] },
  { source: "you", hosts: ["you.com"] },
  { source: "poe", hosts: ["poe.com"] },
];

function matchHost(host: string): string | null {
  const h = host.toLowerCase().replace(/^www\./, "");
  for (const a of AI_ASSISTANTS) {
    if (a.hosts.some((known) => h === known || h.endsWith(`.${known}`))) return a.source;
  }
  return null;
}

/**
 * Recognises an AI assistant by the referring domain or by utm_source
 * (ChatGPT adds utm_source=chatgpt.com to links it cites).
 */
export function detectAiAssistant(referrer: string, utmSource: string | null): string | null {
  if (referrer) {
    try {
      const fromReferrer = matchHost(new URL(referrer).hostname);
      if (fromReferrer) return fromReferrer;
    } catch {
      // not a URL: ignore
    }
  }
  return utmSource ? matchHost(utmSource) : null;
}

export type Utm = { source: string; medium: string | null; campaign: string | null; content: string | null };

/** Keeps UTM values short and to a safe character set before they reach analytics. */
function clean(value: string | null): string | null {
  if (!value) return null;
  const v = value.toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 100);
  return v || null;
}

export function readUtm(search: string): Utm | null {
  const params = new URLSearchParams(search);
  const source = clean(params.get("utm_source"));
  if (!source) return null;
  return {
    source,
    medium: clean(params.get("utm_medium")),
    campaign: clean(params.get("utm_campaign")),
    content: clean(params.get("utm_content")),
  };
}
