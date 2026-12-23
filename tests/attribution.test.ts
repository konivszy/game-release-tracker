import { describe, expect, it } from "vitest";
import { detectAiAssistant, readUtm } from "@/lib/analytics/attribution";

describe("detectAiAssistant", () => {
  it.each([
    ["https://chatgpt.com/", null, "chatgpt"],
    ["https://www.perplexity.ai/search/abc", null, "perplexity"],
    ["https://gemini.google.com/app", null, "gemini"],
    ["https://claude.ai/chat/1", null, "claude"],
    ["", "chatgpt.com", "chatgpt"],
  ])("referrer %s / utm_source %s → %s", (referrer, utm, expected) => {
    expect(detectAiAssistant(referrer, utm)).toBe(expected);
  });

  it("does not treat search engines or look-alike domains as assistants", () => {
    expect(detectAiAssistant("https://www.google.com/", null)).toBeNull();
    expect(detectAiAssistant("https://notchatgpt.com/", null)).toBeNull();
    expect(detectAiAssistant("not a url", "newsletter")).toBeNull();
  });
});

describe("readUtm", () => {
  it("reads and cleans UTM parameters", () => {
    expect(readUtm("?utm_source=Newsletter&utm_medium=email&utm_campaign=Spring Launch&utm_content=hero")).toEqual({
      source: "newsletter",
      medium: "email",
      campaign: "spring-launch",
      content: "hero",
    });
  });
  it("returns null without utm_source", () => {
    expect(readUtm("?utm_medium=email")).toBeNull();
    expect(readUtm("")).toBeNull();
  });
});
