import type { EffectId, ElementId, FormId } from "./catalog";

/**
 * Short spell descriptions built from hand-written templates (docs/DESIGN.md, "Reguli
 * anti-slop" → "Text"). The subject is the spell; "tu" is the caster. Exact numbers stay in
 * the tooltips, not here.
 */

const FORM_CLAUSES: Readonly<Record<FormId, readonly string[]>> = {
  projectile: ["Lovește din zbor"],
  wave: ["Se revarsă peste țintă"],
  pulse: ["Se adună acum", "lovește în tura următoare"],
  orbit: ["Te înconjoară", "lovește ușor", "te apără"],
};

/** Effects are described in this order: on-hit first, then lingering, then on the caster. */
const EFFECT_ORDER: readonly EffectId[] = [
  "pierce",
  "explosion",
  "volley",
  "burn",
  "pool",
  "slow",
  "shield",
  "dodge",
];

const EFFECT_CLAUSES: Readonly<Record<EffectId, Readonly<Record<ElementId, string>>>> = {
  pierce: { fire: "trece prin scuturi", frost: "trece prin scuturi" },
  explosion: { fire: "explodează la impact", frost: "explodează la impact" },
  volley: { fire: "mai trimite o lovitură", frost: "mai trimite o lovitură" },
  burn: { fire: "aprinde ținta", frost: "aprinde ținta" },
  pool: { fire: "lasă pământul în flăcări", frost: "lasă pământul înghețat" },
  slow: { fire: "îi amorțește mâinile", frost: "îi amorțește mâinile" },
  shield: { fire: "te acoperă cu cenușă", frost: "te acoperă cu gheață" },
  dodge: {
    fire: "te scoate din calea primei lovituri",
    frost: "te scoate din calea primei lovituri",
  },
};

/** With Orbită, Scut thickens the orbit's own shield instead of adding a second clause. */
const ORBIT_WITH_SHIELD = "te apără cu un scut gros";

function joinClauses(clauses: readonly string[]): string {
  if (clauses.length <= 1) return clauses.join("");
  return `${clauses.slice(0, -1).join(", ")} și ${clauses[clauses.length - 1]}`;
}

export function describeSpell(spell: {
  readonly form: FormId;
  readonly element: ElementId;
  readonly effects: readonly EffectId[];
}): string {
  const clauses = [...FORM_CLAUSES[spell.form]];
  const effects = EFFECT_ORDER.filter((effect) => spell.effects.includes(effect));
  for (const effect of effects) {
    if (effect === "shield" && spell.form === "orbit") {
      clauses[clauses.length - 1] = ORBIT_WITH_SHIELD;
      continue;
    }
    clauses.push(EFFECT_CLAUSES[effect][spell.element]);
  }
  return `${joinClauses(clauses)}.`;
}
