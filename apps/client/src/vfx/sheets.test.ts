import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  type ElementId,
  IMPACT_LABELS,
  IMPACTS,
  MOTION_LABELS,
  MOTIONS,
  runeLabel,
  SHAPE_LABELS,
  SHAPES,
} from "@arena/runes";
import { describe, expect, it } from "vitest";
import { colors } from "../theme/tokens";
import { type SpellCombination, spellCombinations } from "./combinations";
import {
  type CastContext,
  composeFrame,
  spellFrame,
  spellTimeline,
  type VfxEffect,
} from "./compose";
import { bodyUnit, DODGE_MS, dodgeFighterAlpha, type Fighter } from "./derived";
import type { Frame } from "./display-list";
import { spellSeed } from "./random";
import { frameToSvg, hexColor } from "./svg";
import { PATH } from "./test-support";

/**
 * Contact sheets: one SVG per element, every shape, motion and impact its spells allow, and every
 * rune's mark, each at a few moments. A way to look at the library before the scene and the lab
 * page exist. Set VFX_SHEETS_DIR to write them:
 *   VFX_SHEETS_DIR=/some/dir pnpm exec vitest run apps/client/src/vfx/sheets.test.ts
 */

const CASTER: Fighter = { x: 340, y: 420, groundY: PATH.groundY };
const TARGET: Fighter = { x: PATH.to.x, y: PATH.to.y, groundY: PATH.groundY };

const VIEW = { x: 200, y: 110, width: 880, height: 495 };
const CELL_W = 400;
const CELL_H = 225;
const LABEL_W = 260;
const COLUMNS = 5;
const ROW_H = CELL_H + 34;
const hex = (token: keyof typeof colors) => Number.parseInt(colors[token].slice(1), 16);

interface Cell {
  readonly frame: Frame;
  readonly caption: string;
  readonly casterAlpha?: number;
  readonly targetAlpha?: number;
}

interface Row {
  readonly title: string;
  readonly note: string;
  readonly cells: readonly Cell[];
}

function silhouette(f: Fighter, glow?: { color: number; alpha: number }, alpha = 1): string {
  const h = bodyUnit(f);
  const head = `<circle cx="${f.x}" cy="${f.y - 0.77 * h}" r="${0.25 * h}"/>`;
  const torso = `<polygon points="${f.x - 0.25 * h},${f.y - 0.4 * h} ${f.x + 0.25 * h},${f.y - 0.4 * h} ${f.x + 0.48 * h},${f.groundY} ${f.x - 0.48 * h},${f.groundY}"/>`;
  const line = glow
    ? `stroke="${hexColor(glow.color)}" stroke-opacity="${glow.alpha}" stroke-width="3"`
    : `stroke="${colors.border}" stroke-width="1.5"`;
  return `<g fill="${colors["panel-raised"]}" ${line} opacity="${alpha}">${head}${torso}</g>`;
}

function stage(frame: Frame, cell: Cell): { under: string } {
  const flash = frame.cue.flash;
  const ground = `<rect x="0" y="${PATH.groundY}" width="1280" height="${720 - PATH.groundY}" fill="${colors.panel}"/>`;
  return {
    under:
      ground +
      silhouette(CASTER, flash?.side === "caster" ? flash : undefined, cell.casterAlpha) +
      silhouette(TARGET, flash?.side === "target" ? flash : undefined, cell.targetAlpha),
  };
}

function cueText(frame: Frame): string {
  const cue = frame.cue;
  const parts = [`${frame.shapes.length} forme`];
  if (cue.hitStop) parts.push("oprire");
  if (cue.shake) parts.push(`tremur ${Math.hypot(cue.shake.x, cue.shake.y).toFixed(1)} px`);
  return parts.join(" · ");
}

function renderSheet(title: string, rows: readonly Row[]): string {
  const width = LABEL_W + COLUMNS * (CELL_W + 8) + 16;
  const height = 70 + rows.length * ROW_H;
  const text = (x: number, y: number, size: number, fill: string, value: string, weight = 400) =>
    `<text x="${x}" y="${y}" font-family="Inter, system-ui, sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}">${value}</text>`;
  const body = rows
    .map((row, r) => {
      const y = 60 + r * ROW_H;
      const label =
        text(16, y + 24, 16, colors.text, row.title, 600) +
        row.note
          .split("\n")
          .map((line, i) => text(16, y + 46 + i * 18, 13, colors["text-muted"], line))
          .join("");
      const cells = row.cells
        .map((cell, c) => {
          const x = LABEL_W + c * (CELL_W + 8);
          const svg = frameToSvg(cell.frame, {
            x,
            y,
            width: CELL_W,
            height: CELL_H,
            groundY: PATH.groundY,
            view: VIEW,
            background: hex("sky"),
            ...stage(cell.frame, cell),
          });
          return (
            svg +
            text(
              x,
              y + CELL_H + 15,
              12,
              colors["text-muted"],
              `${cell.caption} · ${cueText(cell.frame)}`,
            )
          );
        })
        .join("");
      return label + cells;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" fill="${colors.bg}"/>${text(16, 36, 22, colors.gold, title, 700)}${body}</svg>`;
}

function pick(
  combos: readonly SpellCombination[],
  test: (c: SpellCombination) => boolean,
): SpellCombination | undefined {
  return combos.find(test);
}

function spellCells(
  spell: SpellCombination,
  times: readonly (readonly [number, string])[],
  context: CastContext = {},
): Cell[] {
  const seed = spellSeed(spell);
  return times.map(([t, caption]) => ({
    frame: spellFrame(spell, PATH, seed, t, context),
    caption,
    ...(spell.effects.includes("dodge") && context.casterMarks !== false
      ? { casterAlpha: dodgeFighterAlpha(t - spellTimeline(spell, seed, context).launchMs) }
      : {}),
  }));
}

const runesOf = (spell: SpellCombination) =>
  [spell.form, spell.element, ...spell.effects].map(runeLabel).join(" + ");

function flightTimes(spell: SpellCombination, shares: readonly number[]) {
  const tl = spellTimeline(spell, spellSeed(spell));
  return shares.map(
    (k) => [Math.round(tl.launchMs + tl.flightMs * k), `zbor ${Math.round(k * 100)}%`] as const,
  );
}

function impactTimes(spell: SpellCombination, after: readonly number[], context: CastContext = {}) {
  const tl = spellTimeline(spell, spellSeed(spell), context);
  return after.map(
    (d) => [tl.impactAt + d, `impact ${d >= 0 ? "+" : "−"}${Math.abs(d)} ms`] as const,
  );
}

function buildRows(element: ElementId): Row[] {
  const combos = spellCombinations().filter((c) => c.element === element);
  const rows: Row[] = [];
  const plain = (c: SpellCombination) => c.effects.length === 0;

  for (const shape of SHAPES) {
    const spell =
      pick(combos, (c) => c.visual.shape === shape && plain(c)) ??
      pick(combos, (c) => c.visual.shape === shape);
    if (!spell) continue;
    rows.push({
      title: `Formă: ${SHAPE_LABELS[shape]}`,
      note: `${runesOf(spell)}\n${MOTION_LABELS[spell.visual.motion]}, ${IMPACT_LABELS[spell.visual.impact]}`,
      cells: spellCells(spell, [
        [Math.round(spellTimeline(spell, spellSeed(spell)).launchMs * 0.6), "lansare"],
        ...flightTimes(spell, [0.2, 0.5, 0.85]),
        ...impactTimes(spell, [0]),
      ]),
    });
  }
  for (const motion of MOTIONS) {
    const spell =
      pick(combos, (c) => c.visual.motion === motion && plain(c) && c.visual.shape !== "wave") ??
      pick(combos, (c) => c.visual.motion === motion);
    if (!spell) continue;
    rows.push({
      title: `Mișcare: ${MOTION_LABELS[motion]}`,
      note: `${runesOf(spell)}\n${SHAPE_LABELS[spell.visual.shape]}`,
      cells: spellCells(spell, flightTimes(spell, [0.1, 0.3, 0.5, 0.7, 0.95])),
    });
  }
  for (const impact of IMPACTS) {
    const spell =
      pick(
        combos,
        (c) => c.visual.impact === impact && c.visual.shape === "sphere" && c.effects.length <= 1,
      ) ?? pick(combos, (c) => c.visual.impact === impact);
    if (!spell) continue;
    rows.push({
      title: `Impact: ${IMPACT_LABELS[impact]}`,
      note: `${runesOf(spell)}\nprimele 60 ms: oprirea la impact`,
      cells: spellCells(spell, impactTimes(spell, [0, 80, 150, 230, 330])),
    });
  }

  const runeRow = (
    title: string,
    note: string,
    test: (c: SpellCombination) => boolean,
    cells: (s: SpellCombination) => Cell[],
  ) => {
    const spell = pick(combos, test);
    if (spell) rows.push({ title, note: `${runesOf(spell)}\n${note}`, cells: cells(spell) });
  };
  const only = (effect: string) => (c: SpellCombination) =>
    c.effects.length === 1 && c.effects[0] === effect && c.form === "projectile";

  runeRow(
    "Bazin",
    "bazinul rămâne după impact",
    (c) => only("pool")(c) && c.visual.impact === "shockwave",
    (s) => spellCells(s, impactTimes(s, [100, 250, 400, 900, 2400])),
  );
  runeRow(
    "Rafală",
    "a doua lovitură, mai mică",
    (c) => only("volley")(c) && c.visual.shape === "lance",
    (s) => {
      const tl = spellTimeline(s, spellSeed(s));
      const second = tl.hits[1] ?? tl.impactAt;
      return spellCells(s, [
        [Math.round(tl.launchMs + tl.flightMs * 0.6), "două lovituri în zbor"],
        [tl.impactAt, "prima lovitură"],
        [second - 40, "a doua sosește"],
        [second, "a doua lovitură"],
        [second + 120, "+120 ms"],
      ]);
    },
  );
  runeRow("Scut", "scut pe tine, în paleta elementului", only("shield"), (s) => {
    const tl = spellTimeline(s, spellSeed(s));
    return spellCells(s, [
      [Math.round(tl.launchMs * 0.6), "se formează"],
      [tl.launchMs + 120, "format"],
      [tl.impactAt, "impact"],
      [tl.durationMs + 500, "rămâne"],
      [tl.durationMs + 1700, "rămâne"],
    ]);
  });
  runeRow(
    "Orbită",
    "inel orbital și scut vizibil pe tine",
    (c) => c.form === "orbit" && c.effects.length === 0,
    (s) => {
      const tl = spellTimeline(s, spellSeed(s));
      return spellCells(s, [
        [tl.launchMs, "lansare"],
        ...flightTimes(s, [0.4, 0.9]),
        ...impactTimes(s, [100]),
        [tl.durationMs + 800, "rămâne"],
      ]);
    },
  );
  runeRow("Eschivă", "te destrami și reapari", only("dodge"), (s) => {
    const tl = spellTimeline(s, spellSeed(s));
    return spellCells(
      s,
      [0.05, 0.25, 0.5, 0.7, 0.9].map(
        (k) => [Math.round(tl.launchMs + DODGE_MS * k), `eschivă ${Math.round(k * 100)}%`] as const,
      ),
    );
  });
  runeRow("Arsură", "flăcări mici pe țintă", only("burn"), (s) =>
    spellCells(s, impactTimes(s, [120, 260, 500, 1200, 2600])),
  );
  runeRow("Încetinire", "brumă pe țintă", only("slow"), (s) =>
    spellCells(s, impactTimes(s, [100, 260, 500, 1200, 2600])),
  );
  runeRow(
    "Străpungere",
    "lovitura trece prin scutul țintei",
    (c) => only("pierce")(c) && c.visual.shape === "lance",
    (s) => {
      const context: CastContext = { targetShield: element === "fire" ? "frost" : "fire" };
      const shield: VfxEffect = {
        kind: "shield",
        start: 0,
        element: context.targetShield ?? "fire",
        fighter: TARGET,
        seed: 7,
      };
      const seed = spellSeed(s);
      return impactTimes(s, [-40, 0, 60, 140, 240], context).map(([t, caption]) => ({
        frame: composeFrame(
          [shield, { kind: "spell", start: 0, spell: s, path: PATH, seed, context }],
          t,
        ),
        caption,
      }));
    },
  );
  runeRow(
    "Explozie pe scut de gheață",
    "explozia sparge scutul înainte de impact",
    (c) => only("explosion")(c) && c.visual.shape === "sphere",
    (s) => {
      // The ice shield stands until the explosion breaks it, just before the contact.
      const seed = spellSeed(s);
      const context: CastContext = { targetShield: "frost" };
      const tl = spellTimeline(s, seed, context);
      const shield: VfxEffect = {
        kind: "shield",
        start: -1000,
        element: "frost",
        fighter: TARGET,
        seed: 9,
      };
      const spell: VfxEffect = { kind: "spell", start: 0, spell: s, path: PATH, seed, context };
      return impactTimes(s, [-80, 0, 60, 150, 260], context).map(([t, caption]) => ({
        frame: composeFrame(t < tl.impactAt - 40 ? [shield, spell] : [spell], t),
        caption,
      }));
    },
  );
  runeRow(
    "Lovitură eschivată",
    "ținta s-a ferit: fără impact",
    (c) => plain(c) && c.form === "projectile",
    (s) => {
      const seed = spellSeed(s);
      const context: CastContext = { dodged: true };
      const tl = spellTimeline(s, seed, context);
      const dodgeStart = tl.impactAt - DODGE_MS / 2;
      const effects: VfxEffect[] = [
        { kind: "spell", start: 0, spell: s, path: PATH, seed, context },
        {
          kind: "dodge",
          start: dodgeStart,
          element: element === "fire" ? "frost" : "fire",
          fighter: TARGET,
          seed: 11,
          away: 1,
        },
      ];
      return [-200, -60, 0, 80, 200].map((d) => ({
        frame: composeFrame(effects, tl.impactAt + d),
        caption: `${d >= 0 ? "+" : ""}${d} ms`,
        targetAlpha: dodgeFighterAlpha(tl.impactAt + d - dodgeStart),
      }));
    },
  );
  runeRow(
    "Puls în așteptare",
    "deasupra celui care l-a aruncat, până tura viitoare",
    (c) => c.form === "pulse",
    (s) => {
      const seed = spellSeed(s);
      return [0, 250, 500, 750, 1000].map((t) => ({
        frame: composeFrame([{ kind: "pulseWait", start: 0, spell: s, path: PATH, seed }], t),
        caption: `${t} ms`,
      }));
    },
  );
  return rows;
}

const ELEMENT_TITLES: Record<ElementId, string> = { fire: "Foc", frost: "Ger" };

function contactSheet(element: ElementId): string {
  return renderSheet(
    `Arena de Cenușă · biblioteca VFX · ${ELEMENT_TITLES[element]}`,
    buildRows(element),
  );
}

describe("contact sheets", () => {
  it("draws one sheet per element, every row filled, no invalid number", () => {
    for (const element of ["fire", "frost"] as const) {
      const sheet = contactSheet(element);
      expect(sheet.startsWith("<svg")).toBe(true);
      expect(sheet).not.toMatch(/NaN|Infinity|undefined/);
      const dir = process.env.VFX_SHEETS_DIR;
      if (dir) {
        mkdirSync(dir, { recursive: true });
        writeFileSync(join(dir, `vfx-${element}.svg`), sheet, "utf8");
      }
    }
  });

  it("shows only what the element's spells allow", () => {
    const fire = buildRows("fire").map((row) => row.title);
    const frost = buildRows("frost").map((row) => row.title);
    expect(fire).toContain(`Impact: ${IMPACT_LABELS.lingeringPool}`);
    expect(fire).not.toContain(`Impact: ${IMPACT_LABELS.freeze}`);
    expect(frost).toContain(`Impact: ${IMPACT_LABELS.freeze}`);
    expect(frost).not.toContain(`Formă: ${SHAPE_LABELS.column}`);
    expect(frost).not.toContain("Bazin");
  });
});
