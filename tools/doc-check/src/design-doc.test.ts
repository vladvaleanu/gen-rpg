import { readFileSync } from "node:fs";
import { enumerateSpells } from "@arena/balance-sim";
import { EVENT_PHASES, EVENT_TYPES, type Phase } from "@arena/engine";
import { castIncantation, MockInterpreter } from "@arena/interpreter";
import { CLIENT_MESSAGES, SERVER_MESSAGES } from "@arena/protocol";
import {
  allowedVisuals,
  BOTS,
  botHp,
  CLASS_IDS,
  CLASSES,
  type ClassId,
  catalog,
  classHp,
  type EffectId,
  type ElementId,
  FORM_IDS,
  IMPACT_LABELS,
  MOTION_LABELS,
  manaCost,
  REJECTION_CATEGORIES,
  type RejectionCategory,
  RUNE_IDS,
  type RuneId,
  rejectionMessage,
  resolveStats,
  runeKind,
  runeLabel,
  runeLexicon,
  SHAPE_LABELS,
  type SpellRunes,
  validateSpell,
} from "@arena/runes";
import { describe, expect, it } from "vitest";
import { colors } from "../../../apps/client/src/theme/tokens";
import { listItems, numbersIn, rowOf, section, tableIn, tables, unquote } from "./markdown";

/**
 * docs/DESIGN.md is the source of truth and catalog.ts holds the numbers. These tests keep the
 * two from drifting apart: change one, and CI asks you to change the other.
 */

const DOC = readFileSync(new URL("../../../docs/DESIGN.md", import.meta.url), "utf8");

const RUNE_BY_LABEL = new Map<string, RuneId>(RUNE_IDS.map((id) => [runeLabel(id), id]));
const CLASS_BY_LABEL = new Map<string, ClassId>(CLASS_IDS.map((id) => [CLASSES[id].label, id]));
const KIND_LABEL = { form: "Formă", element: "Element", effect: "Efect" } as const;

function runeId(label: string): RuneId {
  const id = RUNE_BY_LABEL.get(label.trim());
  if (!id) throw new Error(`unknown rune label in the document: "${label}"`);
  return id;
}

/** "Proiectil + Foc + Explozie" → spell runes, checked for the class of its element. */
function spellFrom(labels: string): { classId: ClassId; spell: SpellRunes } {
  const ids = labels.split("+").map(runeId);
  const element = ids.find((id) => runeKind(id) === "element") as ElementId | undefined;
  const classId = CLASS_IDS.find((id) => CLASSES[id].element === element);
  if (!classId) throw new Error(`no class for "${labels}"`);
  const check = validateSpell(classId, ids);
  if (!check.ok) throw new Error(`invalid spell in the document: "${labels}"`);
  return { classId, spell: check.spell };
}

/** The catalog values that the document's description of a rune must quote, in order. */
function expectedNumbers(id: RuneId): number[] {
  const { forms, effects } = catalog;
  switch (id) {
    case "projectile":
    case "wave":
    case "pulse":
      return [forms[id].damage];
    case "orbit":
      return [forms.orbit.damage, forms.orbit.selfShield];
    case "explosion":
      return [effects.explosion.bonusDamage];
    case "burn":
    case "pool":
      return [effects[id].damagePerTurn, effects[id].durationTurns];
    case "slow":
      return [effects.slow.manaPenalty];
    case "shield":
      return [effects.shield.absorb];
    case "volley":
      return [effects.volley.secondHitDamage];
    default:
      return [];
  }
}

const allSpells = CLASS_IDS.flatMap((id) => enumerateSpells(id));
const manaOf = (spell: SpellRunes) => resolveStats(spell).mana;
const minMana = Math.min(...allSpells.map(manaOf));
const maxMana = Math.max(...allSpells.map(manaOf));

describe("DESIGN.md › Resurse", () => {
  const table = tableIn(DOC, "Resurse");
  const value = (name: string) => rowOf(table, name)[1];

  it("matches the mana rules", () => {
    expect(value("Mană la început")).toBe(`${catalog.rules.startingMana}`);
    expect(value("Regenerare pe tură")).toBe(`+${catalog.rules.manaRegenPerTurn}`);
    expect(value("Mană maximă")).toBe(`${catalog.rules.maxMana}`);
    expect(value("Cost vrajă")).toBe(
      `putere ÷ ${catalog.rules.powerPerMana}, rotunjit în sus (${minMana}–${maxMana} mană)`,
    );
  });

  it("matches the crowd's favor", () => {
    expect(value("Favoarea publicului")).toBe(
      `0–${catalog.rules.maxFavor}, ±${catalog.rules.favorStep} pe eveniment, −${catalog.rules.favorStep} la a ${catalog.rules.favorRepeatCast}-a aruncare a aceleiași vrăji (doar cosmetică)`,
    );
  });

  it("matches the class HP", () => {
    for (const id of CLASS_IDS) {
      expect(value(`HP ${CLASSES[id].label}`)).toBe(`${classHp(id)}`);
    }
    expect(value(`HP ${BOTS.obsidianGolem.label} (bot de test)`)).toBe(`${botHp("obsidianGolem")}`);
  });
});

describe("DESIGN.md › Reguli de bază și de rezolvare", () => {
  it("states the cooldown tiers", () => {
    let previous = 0;
    const parts: string[] = [];
    for (const tier of catalog.rules.cooldownTiers) {
      const low = Math.max(previous + 1, minMana);
      const high = Math.min(tier.upToMana, maxMana);
      previous = tier.upToMana;
      if (low > high) continue;
      parts.push(`${tier.turns} pentru cost ${low === high ? low : `${low}–${high}`}`);
    }
    expect(DOC).toContain(`(din catalog: ${parts.join(", ")})`);
  });

  it("states the turn limit and how shields add up", () => {
    const { forms, effects } = catalog;
    expect(DOC).toContain(`După tura ${catalog.rules.turnLimit}`);
    expect(DOC).toContain(
      `Orbita și Scutul din aceeași vrajă se adună (${forms.orbit.selfShield} + ${effects.shield.absorb} = ${forms.orbit.selfShield + effects.shield.absorb})`,
    );
  });
});

describe("DESIGN.md › Catalogul de rune", () => {
  const table = tableIn(DOC, "Catalogul de rune");

  it("states the shape of a spell and the budget", () => {
    expect(DOC).toContain(
      `0–${catalog.rules.maxEffects} efecte diferite, în maximum ${catalog.rules.powerBudget} de puncte de putere`,
    );
  });

  it("lists every rune once, with its kind, cost and values", () => {
    expect(table.rows).toHaveLength(RUNE_IDS.length);
    const seen = new Set<RuneId>();
    for (const [kind = "", rawLabel = "", effect = "", cost = ""] of table.rows) {
      const id = runeId(rawLabel.replace(/\s*\(.*\)$/, ""));
      seen.add(id);
      expect(kind, rawLabel).toBe(KIND_LABEL[runeKind(id)]);
      expect(cost, rawLabel).toBe(`${resolveCost(id)}p`);
      expect(numbersIn(effect), rawLabel).toEqual(expectedNumbers(id));
      if (runeKind(id) === "effect") {
        const required = catalog.effects[id as EffectId].requiresElement;
        const note = required ? ` (doar ${runeLabel(required).toLowerCase()})` : "";
        expect(rawLabel).toBe(`${runeLabel(id)}${note}`);
      }
    }
    expect(seen.size).toBe(RUNE_IDS.length);
  });

  it("states the mana steps", () => {
    const single = (spells: SpellRunes[]) => {
      const values = new Set(spells.map(manaOf));
      if (values.size !== 1)
        throw new Error(`the document's mana steps no longer hold: ${[...values]}`);
      return [...values][0];
    };
    const has = (s: SpellRunes, e: EffectId) => s.effects.includes(e);
    const none = single(allSpells.filter((s) => s.effects.length === 0));
    const one = single(allSpells.filter((s) => s.effects.length === 1 && !has(s, "dodge")));
    const two = single(
      allSpells.filter(
        (s) =>
          (s.effects.length === 2 && !has(s, "dodge")) ||
          (s.effects.length === 1 && has(s, "dodge")),
      ),
    );
    const dodgePlus = single(allSpells.filter((s) => s.effects.length === 2 && has(s, "dodge")));
    expect(DOC).toContain(
      `fără efecte = ${none} mană; un efect = ${one}; două efecte sau Eschiva singură = ${two}; Eschiva plus încă un efect = ${dodgePlus}`,
    );
  });

  it("computes the worked example correctly", () => {
    const match = DOC.match(
      /„Lance de foc care erupe în lavă la impact” = (.+?) = (\d+)p, (\d+) mană\. Rezultat: (\d+) damage, apoi (\d+) pe tură timp de (\d+) ture\./,
    );
    expect(match).not.toBeNull();
    const [, runes = "", power, mana, damage, perTurn, turns] = match ?? [];
    const stats = resolveStats(spellFrom(runes).spell);
    expect(Number(power)).toBe(stats.power);
    expect(Number(mana)).toBe(stats.mana);
    expect(Number(damage)).toBe(stats.hits[0]);
    expect(Number(perTurn)).toBe(stats.overTime[0]?.damagePerTurn);
    expect(Number(turns)).toBe(stats.overTime[0]?.durationTurns);
  });
});

function resolveCost(id: RuneId): number {
  if (runeKind(id) === "form") return catalog.forms[id as (typeof FORM_IDS)[number]].cost;
  if (runeKind(id) === "element") return catalog.elements[id as ElementId].cost;
  return catalog.effects[id as EffectId].cost;
}

describe("DESIGN.md › Lexiconul runelor", () => {
  it("only lists trigger words the catalog knows", () => {
    for (const [label = "", triggers = ""] of tableIn(DOC, "Lexiconul runelor").rows) {
      const known = runeLexicon(runeId(label)).triggers;
      for (const word of triggers.split(",").map((t) => t.trim())) {
        expect(known, `${label}: „${word}”`).toContain(word);
      }
    }
  });
});

describe("DESIGN.md › Clase", () => {
  const table = tableIn(DOC, "Clase");
  const columns = table.header.slice(1).map((label) => {
    const id = CLASS_BY_LABEL.get(label);
    if (!id) throw new Error(`unknown class column: ${label}`);
    return id;
  });
  const cells = (row: string) => rowOf(table, row).slice(1);
  const labels = (ids: readonly RuneId[]) => ids.map(runeLabel);

  it("matches HP, element and allowed runes", () => {
    columns.forEach((id, i) => {
      const cls = CLASSES[id];
      expect(cells("HP")[i]).toBe(`${classHp(id)}`);
      expect(cells("Element permis")[i]).toBe(runeLabel(cls.element));
      expect(listItems(cells("Forme permise")[i] ?? "")).toEqual(labels(cls.forms));
      expect(new Set(listItems(cells("Efecte permise")[i] ?? ""))).toEqual(
        new Set(labels(cls.effects)),
      );
    });
  });

  it("matches the base abilities: names, runes and mana", () => {
    columns.forEach((id, i) => {
      const items = (cells("Abilități de bază")[i] ?? "").split(" · ");
      const cls = CLASSES[id];
      expect(items).toHaveLength(cls.baseAbilities.length);
      items.forEach((item, j) => {
        const match = item.match(/^(.+?) \((.+?), (\d+)(?: mană)?\)$/);
        const ability = cls.baseAbilities[j];
        expect(match, item).not.toBeNull();
        if (!match || !ability) return;
        const [, name, runes = "", mana] = match;
        const { spell } = spellFrom(runes);
        expect(name).toBe(ability.name);
        expect(spell).toEqual({
          form: ability.form,
          element: cls.element,
          effects: ability.effects,
        });
        expect(Number(mana)).toBe(manaOf(spell));
      });
    });
  });
});

describe("DESIGN.md › Clase › Golemul de Obsidian", () => {
  it("matches the bot's HP, element and abilities", () => {
    const golem = BOTS.obsidianGolem;
    const line =
      section(DOC, "Clase")
        .split("\n")
        .find((item) => item.startsWith(`- **Golemul de Obsidian**`)) ?? "";
    expect(line).toContain(
      `${botHp("obsidianGolem")} HP, element ${runeLabel(golem.element).toLowerCase()}`,
    );
    const items = (line.split("Abilitățile: ")[1] ?? "").replace(/\.$/, "").split(" · ");
    expect(items).toHaveLength(golem.baseAbilities.length);
    items.forEach((item, j) => {
      const match = item.match(/^(.+?) \((.+?), (\d+)(?: mană)?\)$/);
      const ability = golem.baseAbilities[j];
      expect(match, item).not.toBeNull();
      if (!match || !ability) return;
      const [, name, runes = "", mana] = match;
      const { spell } = spellFrom(runes);
      expect(name).toBe(ability.name);
      expect(spell).toEqual({
        form: ability.form,
        element: golem.element,
        effects: ability.effects,
      });
      expect(Number(mana)).toBe(manaOf(spell));
    });
  });
});

describe("DESIGN.md › Interpretare ancorată în text", () => {
  const CATEGORY_BY_LABEL: Record<string, RejectionCategory> = {
    vindecare: "healing",
    "element străin": "foreign_element",
    control: "control",
    invocare: "summon",
    "fără vrajă": "no_spell",
    moderare: "moderation",
  };

  it("computes every example as the code does", () => {
    for (const [description = "", runes = "", result = "", mana = ""] of tableIn(
      DOC,
      "Interpretare ancorată în text",
    ).rows) {
      const rejected = runes.match(/^respinsă: (.+)$/);
      if (rejected) {
        const category = CATEGORY_BY_LABEL[rejected[1] ?? ""];
        const classLabel = description.includes("(Cavaler)") ? "frostKnight" : "ashMage";
        expect(category, description).toBeDefined();
        if (category) expect(unquote(result)).toBe(rejectionMessage(category, classLabel));
        continue;
      }
      const stats = resolveStats(spellFrom(runes).spell);
      expect(Number(mana), description).toBe(stats.mana);
      expect(numbersIn(result)[0], description).toBe(stats.hits[0]);
    }
  });

  it("MockInterpreter gives every example's runes, each anchored in the text", async () => {
    const interpreter = new MockInterpreter();
    for (const [description = "", runes = ""] of tableIn(DOC, "Interpretare ancorată în text")
      .rows) {
      const text = unquote(description.replace(/\s*\((Mag|Cavaler)\)$/, ""));
      const rejected = runes.match(/^respinsă: (.+)$/);
      const classId: ClassId = rejected
        ? description.includes("(Cavaler)")
          ? "frostKnight"
          : "ashMage"
        : spellFrom(runes).classId;
      const result = await castIncantation({ interpreter, classId, text, seed: "doc" });
      if (rejected) {
        expect(result, description).toMatchObject({
          status: "rejected",
          category: CATEGORY_BY_LABEL[rejected[1] ?? ""],
        });
        continue;
      }
      expect(result.status, description).toBe("ok");
      if (result.status !== "ok") continue;
      const { spell } = result;
      expect(
        { form: spell.form, element: spell.element, effects: spell.effects },
        description,
      ).toEqual(spellFrom(runes).spell);
      expect(spell.adjusted, description).toBe(false);
      // Every effect names the player's words; the form too, unless the text leaves it implicit.
      const quoted = new Set(spell.quotes.map((quote) => quote.id));
      for (const effect of spell.effects)
        expect(quoted, `${description}: ${effect}`).toContain(effect);
      for (const quote of spell.quotes) expect(text, description).toContain(quote.quote);
    }
  });
});

describe("DESIGN.md › Eșecuri", () => {
  it("lists every rejection category with the hand-written messages", () => {
    const table = tables(section(DOC, "Eșecuri"))[1];
    expect(table).toBeDefined();
    const found = new Set<RejectionCategory>();
    for (const [name = "", , mage = "", knight = ""] of table?.rows ?? []) {
      const category = name.match(/`(\w+)`/)?.[1] as RejectionCategory | undefined;
      expect(REJECTION_CATEGORIES, name).toContain(category);
      if (!category) continue;
      found.add(category);
      expect(unquote(mage)).toBe(rejectionMessage(category, "ashMage"));
      const knightText = knight === "la fel" ? mage : knight;
      expect(unquote(knightText)).toBe(rejectionMessage(category, "frostKnight"));
    }
    expect(found).toEqual(new Set(REJECTION_CATEGORIES));
  });
});

describe("DESIGN.md › VFX procedural", () => {
  const [library, limits] = tables(section(DOC, "VFX procedural"));

  it("lists the same visual library as the code", () => {
    const options = (layer: string) =>
      new Set(listItems(library?.rows.find((r) => r[0] === layer)?.[1] ?? ""));
    expect(options("Formă")).toEqual(new Set(Object.values(SHAPE_LABELS)));
    expect(options("Mișcare")).toEqual(new Set(Object.values(MOTION_LABELS)));
    expect(options("Impact")).toEqual(new Set(Object.values(IMPACT_LABELS)));
  });

  it("limits shapes and motions per form as the code does", () => {
    for (const form of FORM_IDS) {
      const text = limits?.rows.find((r) => r[0] === runeLabel(form))?.[1] ?? "";
      const part = (name: string) =>
        listItems(text.match(new RegExp(`${name}: ([^;]+)`))?.[1] ?? "");
      const allowed = allowedVisuals({ form, element: "fire", effects: [] });
      expect(part("formă"), form).toEqual(allowed.shapes.map((s) => SHAPE_LABELS[s]));
      expect(part("mișcare"), form).toEqual(allowed.motions.map((m) => MOTION_LABELS[m]));
    }
  });
});

describe("manaCost sanity for the document's range", () => {
  it("reaches both ends of the stated range", () => {
    expect(minMana).toBe(manaCost(catalog.forms.projectile.cost + catalog.elements.fire.cost));
    expect(maxMana).toBe(manaCost(catalog.rules.powerBudget));
  });
});

describe("DESIGN.md › Culori", () => {
  it("has exactly the color tokens of apps/client/src/theme/tokens.ts", () => {
    const fromDoc: Record<string, string> = {};
    for (const [names = "", values = ""] of tableIn(DOC, "Culori").rows) {
      const tokens = names
        .replace(/`/g, "")
        .split("/")
        .map((name) => name.trim());
      const hexes = values.match(/#[0-9A-Fa-f]{6}/g) ?? [];
      expect(hexes, names).toHaveLength(tokens.length);
      tokens.forEach((token, i) => {
        fromDoc[token] = (hexes[i] ?? "").toUpperCase();
      });
    }
    const fromCode = Object.fromEntries(
      Object.entries(colors).map(([token, hex]) => [token, hex.toUpperCase()]),
    );
    expect(fromDoc).toEqual(fromCode);
  });
});

describe("DESIGN.md › Evenimentele turei", () => {
  const PHASE_BY_LABEL: Record<string, Phase> = {
    dezvăluire: "reveal",
    apărare: "defense",
    atac: "attack",
    final: "end",
  };

  it("lists every engine event once, in order, with its phases", () => {
    const rows = tableIn(DOC, "Evenimentele turei").rows;
    expect(rows.map(([event = ""]) => event.replaceAll("`", ""))).toEqual(EVENT_TYPES);
    for (const [event = "", phases = ""] of rows) {
      const type = event.replaceAll("`", "") as keyof typeof EVENT_PHASES;
      const fromDoc = phases.split(",").map((label) => {
        const phase = PHASE_BY_LABEL[label.trim()];
        if (!phase) throw new Error(`unknown phase in the document: ${label}`);
        return phase;
      });
      expect(fromDoc, type).toEqual([...EVENT_PHASES[type]]);
    }
  });
});

describe("DESIGN.md › Mesaje", () => {
  it("lists exactly the protocol's messages, in each direction", () => {
    const rows = tableIn(DOC, "Mesaje").rows;
    const names = (direction: (text: string) => boolean) =>
      rows.filter(([dir = ""]) => direction(dir)).map(([, name = ""]) => name.replaceAll("`", ""));
    expect(names((dir) => dir.startsWith("client"))).toEqual(Object.keys(CLIENT_MESSAGES));
    expect(names((dir) => dir.startsWith("server"))).toEqual(Object.keys(SERVER_MESSAGES));
  });
});
