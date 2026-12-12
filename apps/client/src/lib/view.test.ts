import { catalog, RUNE_IDS } from "@arena/runes";
import { describe, expect, it } from "vitest";
import { ICONS } from "../icons/icons";
import {
  abilityView,
  effectSummary,
  runeTooltip,
  runeView,
  type StatusKind,
  slotTooltip,
  spellView,
  splitSentences,
  statusView,
} from "./view";

/** The SpellCard example of docs/design-system/components.md, with the catalog's numbers. */
const lanceDeJar = spellView({
  name: "Lance de jar",
  form: "projectile",
  element: "fire",
  effects: ["burn", "explosion"],
  quotes: [{ id: "explosion", quote: "care explodează" }],
  dropped: [{ id: "pool", quote: "lasă lavă pe pământ" }],
});

describe("spellView", () => {
  it("orders the runes form, element, effects and reads the numbers from the catalog", () => {
    expect(lanceDeJar.runes.map((rune) => rune.id)).toEqual([
      "projectile",
      "fire",
      "explosion",
      "burn",
    ]);
    expect(lanceDeJar.power).toBe(80);
    expect(lanceDeJar.budget).toBe(catalog.rules.powerBudget);
    expect(lanceDeJar.mana).toBe(4);
    expect(lanceDeJar.cooldown).toBe(2);
    expect(lanceDeJar.summary).toBe("26 damage · apoi 6 pe tură, 2 ture");
    expect(lanceDeJar.description).toBe("Lovește din zbor, explodează la impact și aprinde ținta.");
  });

  it("keeps the author's words, and the cut runes with theirs", () => {
    expect(lanceDeJar.runes[2]?.quote).toBe("care explodează");
    expect(lanceDeJar.runes[0]?.quote).toBeUndefined();
    expect(lanceDeJar.adjusted).toBe(true);
    expect(lanceDeJar.cut).toHaveLength(1);
    expect(lanceDeJar.cut[0]?.quote).toBe("lasă lavă pe pământ");
    expect(lanceDeJar.cut[0]?.tooltip.rule).toContain("buget");
  });

  it("describes shields, pulses, piercing, slowing and dodging in short", () => {
    expect(abilityView("ashMage", 1).summary).toBe("8 damage · scut 25");
    expect(abilityView("ashMage", 2).summary).toBe("24 damage · lovește tura următoare");
    expect(abilityView("frostKnight", 2).summary).toBe("16 damage · ignoră scutul");
    const slowDodge = spellView({
      name: "Pas de brumă",
      form: "orbit",
      element: "frost",
      effects: ["slow", "dodge"],
    });
    expect(effectSummary(slowDodge.stats)).toBe("8 damage · încetinire · scut 10 · eschivă");
  });
});

describe("tooltips", () => {
  it("split a text into its first sentence and the rest", () => {
    expect(splitSentences("16 damage. Scutul contează pe jumătate.")).toEqual({
      body: "16 damage.",
      rule: "Scutul contează pe jumătate.",
    });
    expect(splitSentences("20 damage direct.")).toEqual({ body: "20 damage direct." });
  });

  it("name a rune with its kind and points", () => {
    expect(runeTooltip("explosion")).toEqual({
      title: "Explozie",
      kind: "efect · 20p",
      body: "+6 damage la prima lovitură.",
      rule: "Sparge scutul de gheață înainte de impact.",
    });
    expect(runeView("fire").kind).toBe("element");
  });

  it("describe a slot with its runes, cost and cooldown", () => {
    expect(slotTooltip(abilityView("ashMage", 1))).toEqual({
      title: "Scut de cenușă",
      kind: "Orbită, Foc, Scut · 3 mană",
      body: "8 damage, scut 25 pe tine. Reîncărcare 2 ture.",
      spell: true,
    });
  });
});

describe("statusView", () => {
  it("gives every status its chip, its full name and its tooltip", () => {
    const burn = statusView({ kind: "burn", element: "fire", damage: 6, turnsLeft: 2 });
    expect(burn).toMatchObject({ short: "Arsură", value: 2, turnsLeft: 2 });
    expect(burn.label).toBe("Arsură, 6 damage pe tură, încă 2 ture");
    expect(burn.tooltip.body).toBe("6 damage la finalul turei, încă 2 ture.");

    const ice = statusView({ kind: "iceShield", element: "frost", absorb: 25 });
    expect(ice).toMatchObject({ short: "Scut", value: 25 });
    expect(ice.tooltip.title).toBe("Scut de gheață");

    const slow = statusView({ kind: "slow", element: "frost", turnsLeft: 1, gain: 2, usual: 3 });
    expect(slow.tooltip.body).toBe("La finalul turei primești +2 mană în loc de +3.");
    expect(statusView({ kind: "pool", element: "fire", damage: 4, turnsLeft: 3 }).value).toBe(3);
    expect(statusView({ kind: "shield", element: "fire", absorb: 25 }).label).toContain("25");
    expect(statusView({ kind: "dodge", element: "fire" }).value).toBeUndefined();
    expect(statusView({ kind: "pulse", element: "fire", damage: 24 }).short).toBe("Puls");
  });
});

describe("icons", () => {
  it("draw every rune and every status", () => {
    const statuses: StatusKind[] = [
      "burn",
      "pool",
      "slow",
      "shield",
      "iceShield",
      "dodge",
      "pulse",
    ];
    for (const id of [...RUNE_IDS, ...statuses]) expect(ICONS[id].length, id).toBeGreaterThan(0);
  });
});
