import { describe, expect, it } from "vitest";
import { toStoreLink } from "@/lib/stores";

describe("toStoreLink", () => {
  it("accepts https links on the store's own host", () => {
    expect(toStoreLink("steam", "https://store.steampowered.com/app/123/")).toEqual({
      slug: "steam",
      name: "Steam",
      url: "https://store.steampowered.com/app/123/",
    });
    expect(toStoreLink("itch", "https://studio.itch.io/game")?.name).toBe("itch.io");
  });

  it.each([
    ["javascript URL", "steam", "javascript:alert(1)"],
    ["plain http", "steam", "http://store.steampowered.com/app/1"],
    ["look-alike host", "steam", "https://store.steampowered.com.evil.example/app/1"],
    ["another store's host", "gog", "https://store.steampowered.com/app/1"],
    ["unknown store", "shady-store", "https://example.com/"],
    ["empty url", "steam", ""],
    ["not a url", "steam", "store.steampowered.com/app/1"],
  ])("drops %s", (_label, store, url) => {
    expect(toStoreLink(store, url)).toBeNull();
  });
});
