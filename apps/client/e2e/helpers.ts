import { type Browser, expect, type Page } from "@playwright/test";
import { ro } from "../src/copy/ro";

/** A screen of the flow, by its route. */
export const screen = (page: Page, route: string) => page.locator(`[data-screen="${route}"]`);

/** A new browser that goes through entry and class and arrives in the lobby. */
export async function enterAndChoose(
  browser: Browser,
  name: string,
  classLabel: string,
): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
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

/** One player creates a room, the other joins it by its code; both arrive in preparation. */
export async function meet(host: Page, guest: Page): Promise<void> {
  await host.getByRole("button", { name: ro.lobby.createRoom }).click();
  const code = await host.locator("[data-room-code]").first().getAttribute("data-room-code");
  expect(code).toMatch(/^[A-HJ-NP-Z]{5}$/);
  await guest.getByLabel(new RegExp(ro.lobby.codeLabel)).fill(code ?? "");
  await guest.getByRole("button", { name: ro.lobby.join, exact: true }).click();
  for (const page of [host, guest]) await expect(screen(page, "pregatire")).toBeVisible();
}
