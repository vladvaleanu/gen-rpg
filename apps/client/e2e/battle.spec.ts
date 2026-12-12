import { CLASSES, catalog } from "@arena/runes";
import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { ro } from "../src/copy/ro";
import { enterAndChoose, meet, screen } from "./helpers";

/**
 * PR 8.1, "Gata când": two players play a match to the end in the client, by choosing slots or
 * passing. One plays with the keys (1–7, Space), the other with the mouse (slot, „Aruncă”, Pas).
 * Every number on screen comes from the server; the test only reads it.
 */

// In CI there is no GPU: the arena behind the HUD draws in software and every step waits longer.
test.describe.configure({ timeout: 300_000 });
const slow = { timeout: 60_000 };

const plate = (page: Page, side: "you" | "opponent") =>
  page.getByRole("region", {
    name: side === "you" ? ro.common.you : ro.battle.opponent.plate,
    exact: true,
  });

async function meter(page: Page, side: "you" | "opponent", name: string): Promise<number> {
  const value = await plate(page, side)
    .getByRole("meter", { name, exact: true })
    .getAttribute("aria-valuenow");
  return Number(value);
}

const hp = (page: Page, side: "you" | "opponent") => meter(page, side, ro.common.hpLabel);
const mana = (page: Page, side: "you" | "opponent") => meter(page, side, ro.common.manaLabel);
const slotButtons = (page: Page) => page.locator("[data-slot] button");
const dock = (page: Page, state: string) => page.locator(`[data-dock="${state}"]`);
const turnHeading = (page: Page, turn: number) =>
  page.getByRole("heading", { level: 1, name: ro.battle.turn(turn), exact: true });

interface SlotState {
  readonly index: number;
  readonly cost: number;
  readonly ready: boolean;
  readonly pressed: boolean;
}

/** The slots as a player reads them: cost and state from each slot's accessible name. */
async function slotsOf(page: Page): Promise<SlotState[]> {
  const buttons = await slotButtons(page).evaluateAll((nodes) =>
    nodes.map((node) => ({
      label: node.getAttribute("aria-label") ?? "",
      disabled: node.getAttribute("aria-disabled") === "true",
      pressed: node.getAttribute("aria-pressed") === "true",
    })),
  );
  return buttons.map((button, index) => {
    // „Minge de foc, 2 mană, tasta 1”; short of mana: „…, ai nevoie de 4 mană, tasta 1”.
    const ready = /, \d+ mană, tasta \d$/.test(button.label) && !button.label.includes("nevoie");
    const cost = Number(/(\d+) mană, tasta/.exec(button.label)?.[1] ?? 0);
    return { index, cost, ready: ready && !button.disabled, pressed: button.pressed };
  });
}

/** The cheapest slot you can cast now, or null: then you pass. */
async function cheapest(page: Page): Promise<SlotState | null> {
  const ready = (await slotsOf(page)).filter((slot) => slot.ready);
  return ready.sort((a, b) => a.cost - b.cost || a.index - b.index)[0] ?? null;
}

/** Keys only: 1–7 select (a second press deselects), Space confirms. */
async function playWithKeys(page: Page): Promise<void> {
  const slot = await cheapest(page);
  if (!slot) {
    await page.getByRole("button", { name: ro.battle.pass, exact: true }).click();
    return;
  }
  // Away from any button: Space on a focused button keeps its own meaning.
  await page.getByRole("heading", { level: 1 }).focus();
  if (!slot.pressed) await page.keyboard.press(String(slot.index + 1));
  await page.keyboard.press("Space");
}

/** Mouse only: the slot, then „Aruncă” on its card; Pas when nothing can be cast. */
async function playWithMouse(page: Page): Promise<void> {
  const slot = await cheapest(page);
  if (!slot) {
    await page.getByRole("button", { name: ro.battle.pass, exact: true }).click();
    return;
  }
  if (!slot.pressed) await slotButtons(page).nth(slot.index).click();
  await page.getByRole("button", { name: /^Aruncă · \d+ mană/ }).click();
}

test("two players play a match to the end by choosing slots or passing", async ({ browser }) => {
  const mara = await enterAndChoose(browser, "Mara", CLASSES.ashMage.label);
  const radu = await enterAndChoose(browser, "Radu", CLASSES.frostKnight.label);
  await meet(mara, radu);
  for (const page of [mara, radu])
    await page.getByRole("button", { name: ro.preparation.confirm }).click();
  for (const page of [mara, radu]) await expect(dock(page, "active")).toBeVisible(slow);

  // The HUD over the arena has no accessibility violations.
  const scan = await new AxeBuilder({ page: mara }).analyze();
  expect(scan.violations.map((v) => `${v.id}: ${v.nodes.length} × ${v.help}`)).toEqual([]);

  // Turn 1: the 7 slots with their keys, slot 1 selected, its card in the dock.
  const [fireball] = CLASSES.ashMage.baseAbilities;
  await expect(slotButtons(mara)).toHaveCount(7);
  await expect(slotButtons(mara).first()).toHaveAttribute("aria-pressed", "true");
  await expect(mara.getByRole("article", { name: fireball.name })).toBeVisible();
  await expect(slotButtons(mara).last()).toHaveAttribute(
    "aria-label",
    ro.battle.slots.emptyLabel(ro.battle.slots.improvisation, 7),
  );
  // Each screen shows both fighters with the same numbers.
  expect(await hp(mara, "opponent")).toBe(await hp(radu, "you"));
  expect(await hp(radu, "opponent")).toBe(await hp(mara, "you"));
  for (const page of [mara, radu]) {
    expect(await mana(page, "you")).toBe(catalog.rules.startingMana);
  }
  const raduHp = await hp(radu, "you");

  // Mara: 1 deselects the slot, 1 selects it again, Space casts it.
  await mara.getByRole("heading", { level: 1 }).focus();
  await mara.keyboard.press("1");
  await expect(mara.getByText(ro.battle.cardEmpty)).toBeVisible();
  await mara.keyboard.press("1");
  await expect(mara.getByRole("article", { name: fireball.name })).toBeVisible();
  await mara.keyboard.press("Space");
  await expect(mara.getByRole("status").filter({ hasText: ro.battle.chosen })).toBeVisible();
  await expect(plate(radu, "opponent")).toContainText(ro.battle.opponent.ready);

  // Radu passes; the turn resolves on both screens and the next one starts.
  await radu.getByRole("button", { name: ro.battle.pass, exact: true }).click();
  for (const page of [mara, radu]) await expect(turnHeading(page, 2)).toBeAttached(slow);
  for (const page of [mara, radu]) await expect(dock(page, "active")).toBeVisible(slow);
  const hit = raduHp - (await hp(radu, "you"));
  expect(hit).toBeGreaterThan(0);
  expect(await hp(mara, "opponent")).toBe(raduHp - hit);
  const regen = catalog.rules.manaRegenPerTurn;
  expect(await mana(radu, "you")).toBe(catalog.rules.startingMana + regen);
  expect(await mana(mara, "opponent")).toBe(await mana(radu, "you"));
  expect(await mana(radu, "opponent")).toBe(await mana(mara, "you"));
  expect(await mana(mara, "you")).toBeLessThan(catalog.rules.startingMana + regen);
  // The cast slot cools down: its turns over the icon, its name says so.
  await expect(slotButtons(mara).first()).toHaveAttribute("aria-label", /în reîncărcare/);
  await expect(slotButtons(mara).first()).toHaveAttribute("aria-disabled", "true");

  // Then on to the end: each casts their cheapest ready slot, or passes.
  const finished = async () =>
    (await screen(mara, "rezultat").isVisible()) && (await screen(radu, "rezultat").isVisible());
  for (let turn = 2; turn <= catalog.rules.turnLimit + 1 && !(await finished()); turn++) {
    for (const [page, play] of [
      [mara, playWithKeys],
      [radu, playWithMouse],
    ] as const) {
      const active = dock(page, "active");
      await expect(active.or(screen(page, "rezultat"))).toBeVisible(slow);
      if (await screen(page, "rezultat").isVisible()) continue;
      await play(page);
      await expect(active).toHaveCount(0, slow);
    }
  }
  for (const page of [mara, radu]) await expect(screen(page, "rezultat")).toBeVisible(slow);
});
