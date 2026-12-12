import { CLASSES } from "@arena/runes";
import { expect, test } from "@playwright/test";
import { ro } from "../src/copy/ro";
import { enterAndChoose, meet, screen } from "./helpers";

/**
 * PR 6.3, "Gata când": two browsers reach the battle screen together — entry, class, lobby (one
 * creates the room, the other joins by its code), preparation, battle.
 */
test("two browsers reach the battle screen together", async ({ browser }) => {
  const mara = await enterAndChoose(browser, "Mara", CLASSES.ashMage.label);
  const radu = await enterAndChoose(browser, "Radu", CLASSES.frostKnight.label);
  await meet(mara, radu);

  for (const page of [mara, radu])
    await page.getByRole("button", { name: ro.preparation.confirm }).click();
  for (const page of [mara, radu]) await expect(screen(page, "lupta")).toBeVisible();

  // Each sees both fighters, by name.
  for (const page of [mara, radu]) {
    await expect(screen(page, "lupta")).toContainText("Mara");
    await expect(screen(page, "lupta")).toContainText("Radu");
  }
});
