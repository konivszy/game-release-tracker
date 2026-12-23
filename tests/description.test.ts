import { describe, expect, it } from "vitest";
import { htmlToText } from "@/lib/rawg/mappers";

describe("htmlToText", () => {
  it("turns paragraphs and line breaks into text with newlines", () => {
    expect(htmlToText("<p>First line.</p><p>Second&nbsp;part.<br>Third</p>")).toBe("First line.\n\nSecond part.\nThird");
  });

  it("removes tags and decodes entities", () => {
    expect(htmlToText('<p>Tom &amp; Jerry &mdash; <a href="https://x.test">link</a> &#39;quoted&#39;</p>')).toBe(
      "Tom & Jerry \u2014 link 'quoted'",
    );
  });

  it("returns an empty string for missing input", () => {
    expect(htmlToText(null)).toBe("");
    expect(htmlToText("")).toBe("");
  });
});
