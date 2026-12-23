import { describe, expect, it } from "vitest";
import { steamAppId, toSteamScreenshots } from "@/lib/steam";

const body = (screenshots: unknown[], success = true) => ({
  "2769570": { success, data: { screenshots } },
});

describe("steamAppId", () => {
  it("reads the app id from a store link", () => {
    expect(steamAppId("https://store.steampowered.com/app/2769570/Fable/?curator_clanid=1")).toBe("2769570");
    expect(steamAppId("https://store.steampowered.com/app/2769570")).toBe("2769570");
  });

  it("rejects other hosts, other paths and non-https links", () => {
    expect(steamAppId("https://evil.example/app/2769570/")).toBeNull();
    expect(steamAppId("https://store.steampowered.com/sub/123/")).toBeNull();
    expect(steamAppId("http://store.steampowered.com/app/2769570/")).toBeNull();
    expect(steamAppId("javascript:alert(1)")).toBeNull();
    expect(steamAppId(null)).toBeNull();
  });
});

describe("toSteamScreenshots", () => {
  const shot = (host: string, path = "ss_1.1920x1080.jpg") => ({
    path_full: `https://${host}/store_item_assets/steam/apps/2769570/${path}`,
  });

  it("maps full-size screenshots from Steam image hosts", () => {
    const out = toSteamScreenshots(body([shot("shared.akamai.steamstatic.com"), shot("shared.steamstatic.com", "b.jpg")]), "2769570");
    expect(out).toHaveLength(2);
    expect(out[0]).toMatchObject({ id: 0, width: 1920, height: 1080 });
    expect(out[0].url).toContain("shared.akamai.steamstatic.com");
  });

  it("drops screenshots from other hosts", () => {
    const out = toSteamScreenshots(body([shot("example.com"), shot("shared.akamai.steamstatic.com")]), "2769570");
    expect(out).toHaveLength(1);
  });

  it("returns nothing when Steam reports failure or the shape changes", () => {
    expect(toSteamScreenshots(body([shot("shared.akamai.steamstatic.com")], false), "2769570")).toEqual([]);
    expect(toSteamScreenshots({ "2769570": { success: true, data: { screenshots: "oops" } } }, "2769570")).toEqual([]);
    expect(toSteamScreenshots(null, "2769570")).toEqual([]);
    expect(toSteamScreenshots(body([]), "999")).toEqual([]);
  });

  it("caps the number of screenshots", () => {
    const many = Array.from({ length: 20 }, (_, i) => shot("shared.akamai.steamstatic.com", `s${i}.jpg`));
    expect(toSteamScreenshots(body(many), "2769570")).toHaveLength(12);
  });
});
