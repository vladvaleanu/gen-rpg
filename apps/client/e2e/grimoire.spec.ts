import { CLASSES } from "@arena/runes";
import { expect, type Page, test } from "@playwright/test";
import { ro } from "../src/copy/ro";
import { enterAndChoose, meet, screen } from "./helpers";

/**
 * PR 6.4, "Gata când": a spell written and kept in the Grimoire is there in the next preparation.
 */

/** The names of the player's spells for a class, as the server keeps them. */
async function spellNames(page: Page, classId: string): Promise<string[]> {
  return page.evaluate(async (id) => {
    const token = localStorage.getItem("arena.token");
    const response = await fetch(`/api/grimoar?clasa=${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const { spells } = (await response.json()) as { spells: { name: string }[] };
    return spells.map((spell) => spell.name);
  }, classId);
}

test("a spell kept in the Grimoire is offered in preparation", async ({ browser }) => {
  const mara = await enterAndChoose(browser, "Mara", CLASSES.ashMage.label);
  const starters = await spellNames(mara, "ashMage");
  expect(starters).toHaveLength(3);

  await mara.goto("/#/grimoar");
  const grimoire = screen(mara, "grimoar");
  await expect(grimoire).toBeVisible();
  await grimoire.getByPlaceholder(ro.incantation.placeholder).fill("Lance de foc care explodează");
  await grimoire.getByRole("button", { name: ro.incantation.submit }).click();
  await grimoire.getByRole("button", { name: ro.grimoire.save }).click();
  await expect(grimoire.getByText(ro.grimoire.saved)).toBeVisible();

  const kept = (await spellNames(mara, "ashMage")).filter((name) => !starters.includes(name));
  expect(kept).toHaveLength(1);
  const name = kept[0] ?? "";
  await expect(grimoire).toContainText(name);

  // The same words again: the spell is already kept.
  await grimoire.getByPlaceholder(ro.incantation.placeholder).fill("Lance de foc care explodează");
  await grimoire.getByRole("button", { name: ro.incantation.submit }).click();
  await expect(grimoire.getByText(ro.grimoire.alreadySaved)).toBeVisible();

  await mara.goto("/#/lobby");
  const radu = await enterAndChoose(browser, "Radu", CLASSES.frostKnight.label);
  await meet(mara, radu);
  await expect(
    screen(mara, "pregatire").getByRole("option", { name: new RegExp(name) }),
  ).toBeVisible();
});
