import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { ro } from "../src/copy/ro";

/**
 * /scena-lab (PR 7.1): the arena starts, draws frames and plays every part of the scene without an
 * error. No pixel captures of the canvas: the drawing is judged by eye in the lab, not by diff.
 */

// In CI there is no GPU: WebGL runs in software, the arena takes ~20 s to start and every click waits
// for a slow frame.
test.describe.configure({ timeout: 120_000 });

const frames = (page: Page) =>
  page.locator("[data-readout]").evaluate((node) => Number(node.getAttribute("data-frames")));

test.beforeEach(async ({ page }) => {
  await page.goto("/#/scena-lab");
  await expect(page.locator('[data-screen="scena-lab"]')).toBeVisible();
});

test("the arena starts and its frames advance", async ({ page }) => {
  await expect(page.locator('[data-arena="ready"] canvas')).toBeVisible({ timeout: 20_000 });
  await expect.poll(() => frames(page)).toBeGreaterThan(0);
  const before = await frames(page);
  await expect.poll(() => frames(page)).toBeGreaterThan(before + 10);
});

test("every part of the scene plays without an error", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await expect(page.locator('[data-arena="ready"]')).toBeVisible({ timeout: 20_000 });
  const lab = ro.sceneLab;
  for (const label of [
    lab.castFire,
    lab.castFrost,
    lab.hitFire,
    lab.hitFrost,
    lab.travelFire,
    lab.travelFrost,
    lab.testList,
    lab.swap,
    lab.reducedMotion,
    lab.travelFire,
    lab.rest,
  ]) {
    await page.getByRole("button", { name: label, exact: true }).click();
    await page.waitForTimeout(150);
  }
  const before = await frames(page);
  await expect.poll(() => frames(page)).toBeGreaterThan(before);
  expect(errors).toEqual([]);
});

test("the lab has no accessibility violations", async ({ page }) => {
  await expect(page.locator('[data-arena="ready"]')).toBeVisible({ timeout: 20_000 });
  const results = await new AxeBuilder({ page }).analyze();
  const violations = results.violations.map((v) => `${v.id}: ${v.nodes.length} × ${v.help}`);
  expect(violations).toEqual([]);
});
