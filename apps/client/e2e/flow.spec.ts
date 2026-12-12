import { CLASSES } from "@arena/runes";
import { type BrowserContext, expect, type Page, test } from "@playwright/test";
import { ro } from "../src/copy/ro";

/**
 * PR 6.3, "Gata când": two browsers reach the battle screen together — entry, class, lobby (one
 * creates the room, the other joins by its code), preparation, battle.
 */

const screen = (page: Page, route: string) => page.locator(`[data-screen="${route}"]`);

async function enterAndChoose(
  context: BrowserContext,
  name: string,
  classLabel: string,
): Promise<Page> {
  const page = await context.newPage();
  await page.goto("/#/intrare");
  await expect(screen(page, "intrare")).toBeVisible();
  await page.getByLabel(ro.entry.nameLabel).fill(name);
  await page.getByRole("button", { name: ro.entry.submit }).click();
  await expect(screen(page, "clasa")).toBeVisible();
  await page.getByRole("radio", { name: new RegExp(classLabel) }).click();
  await page.getByRole("button", { name: ro.classSelect.confirm }).click();
  await expect(screen(page, "lobby")).toBeVisible();
  return page;
}

test("two browsers reach the battle screen together", async ({ browser }) => {
  const mara = await enterAndChoose(await browser.newContext(), "Mara", CLASSES.ashMage.label);
  const radu = await enterAndChoose(await browser.newContext(), "Radu", CLASSES.frostKnight.label);

  await mara.getByRole("button", { name: ro.lobby.createRoom }).click();
  const code = await mara.locator("[data-room-code]").first().getAttribute("data-room-code");
  expect(code).toMatch(/^[A-HJ-NP-Z]{5}$/);

  await radu.getByLabel(new RegExp(ro.lobby.codeLabel)).fill(code ?? "");
  await radu.getByRole("button", { name: ro.lobby.join, exact: true }).click();

  for (const page of [mara, radu]) await expect(screen(page, "pregatire")).toBeVisible();
  for (const page of [mara, radu])
    await page.getByRole("button", { name: ro.preparation.confirm }).click();
  for (const page of [mara, radu]) await expect(screen(page, "lupta")).toBeVisible();

  // Each sees both fighters, by name.
  for (const page of [mara, radu]) {
    await expect(screen(page, "lupta")).toContainText("Mara");
    await expect(screen(page, "lupta")).toContainText("Radu");
  }
});
