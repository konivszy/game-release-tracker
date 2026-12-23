import { expect, test } from "@playwright/test";

const GAME = "Ashen Meridian";
const GAME_SLUG = "ashen-meridian";

test.describe("search", () => {
  test("suggestions appear while typing and open the game page", async ({ page }) => {
    await page.goto("/");

    const search = page.getByRole("combobox", { name: "Search games" });
    await search.fill("Ashen");

    const option = page.getByRole("option", { name: new RegExp(GAME) });
    await expect(option).toBeVisible();
    await option.click();

    await expect(page).toHaveURL(new RegExp(`/games/${GAME_SLUG}$`));
    await expect(page.getByRole("heading", { level: 1, name: GAME })).toBeVisible();
  });

  test("submitting the form shows matching games on the search page", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("combobox", { name: "Search games" }).fill("Hollow");
    await page.getByRole("combobox", { name: "Search games" }).press("Enter");

    await expect(page).toHaveURL(/\/search\?q=Hollow/);
    await expect(page.getByRole("heading", { level: 1, name: /Results for/ })).toContainText(/hollow/i);
    await expect(page.getByRole("link", { name: /Hollow Lantern/ }).first()).toBeVisible();
  });

  test("an unknown title shows the empty state", async ({ page }) => {
    await page.goto("/search?q=zzqxnothinglikethis");

    await expect(page.getByText("No games found. Try a shorter or different name.")).toBeVisible();
  });
});

test.describe("watchlist", () => {
  test.beforeEach(async ({ page }) => {
    // Each test starts with an empty list, whatever earlier runs left in this browser profile.
    await page.goto("/watchlist");
    await page.evaluate(() => localStorage.clear());
  });

  test("an empty watchlist explains how to add games", async ({ page }) => {
    await page.goto("/watchlist");

    await expect(page.getByText("Nothing saved yet")).toBeVisible();
    await expect(page.getByRole("link", { name: "Browse upcoming games" })).toBeVisible();
  });

  test("a game saved from search results stays after reload and can be removed", async ({ page }) => {
    await page.goto(`/search?q=${encodeURIComponent(GAME)}`);

    const add = page.getByRole("button", { name: `Add ${GAME} to watchlist` });
    await add.click();
    await expect(page.getByRole("button", { name: `Remove ${GAME} from watchlist` })).toHaveAttribute("aria-pressed", "true");

    await page.goto("/watchlist");
    await expect(page.getByRole("link", { name: new RegExp(GAME) }).first()).toBeVisible();

    await page.reload();
    await expect(page.getByRole("link", { name: new RegExp(GAME) }).first()).toBeVisible();

    await page.getByRole("button", { name: `Remove ${GAME} from watchlist` }).click();
    await expect(page.getByText("Nothing saved yet")).toBeVisible();
  });

  test("the game page toggles the same saved entry", async ({ page }) => {
    await page.goto(`/games/${GAME_SLUG}`);

    const toggle = page.getByRole("button", { name: "Add to watchlist" });
    await toggle.click();
    await expect(page.getByRole("button", { name: "On your watchlist" })).toHaveAttribute("aria-pressed", "true");

    await page.goto("/watchlist");
    await expect(page.getByRole("link", { name: new RegExp(GAME) }).first()).toBeVisible();
  });
});
