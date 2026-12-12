import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * /ui-lab (docs/design-system/components.md): every component, in every state, captured and
 * compared with the approved captures; the whole page scanned for accessibility problems.
 */

test.beforeEach(async ({ page }) => {
  await page.goto("/#/ui-lab");
  await page.evaluate(() => document.fonts.ready);
});

test("every component of the design system has its section", async ({ page }) => {
  const names = await page
    .locator("[data-component]")
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-component")));
  expect(names).toEqual(
    expect.arrayContaining(["Button", "Panel", "SpellCard", "HpBar", "ResultSummary"]),
  );
  expect(names.length).toBeGreaterThanOrEqual(21);
});

test("each component looks as approved", async ({ page }) => {
  const sections = page.locator("[data-component]");
  const names = await sections.evaluateAll((nodes) =>
    nodes.map((node) => node.getAttribute("data-component") ?? ""),
  );
  for (const name of names) {
    await expect.soft(page.locator(`[data-component="${name}"]`)).toHaveScreenshot(`${name}.png`);
  }
});

test("the page has no accessibility violations", async ({ page }) => {
  const results = await new AxeBuilder({ page }).analyze();
  const violations = results.violations.map((v) => `${v.id}: ${v.nodes.length} × ${v.help}`);
  expect(violations).toEqual([]);
});
