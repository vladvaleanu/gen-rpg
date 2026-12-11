import { describe, expect, it } from "vitest";
import { catalog, type EffectId, type ElementId, type FormId } from "./catalog";
import { resolveStats } from "./spell";

// One block per rune: what each rune does to a spell's final values.
// Expected values are read from the catalog, so rebalancing does not rewrite these tests.

const stats = (form: FormId, element: ElementId, effects: EffectId[] = []) =>
  resolveStats({ form, element, effects });
const { forms, effects } = catalog;

describe("form: Proiectil (projectile)", () => {
  it("is one immediate direct hit with no shield tricks", () => {
    const s = stats("projectile", "fire");
    expect(s.hits).toEqual([forms.projectile.damage]);
    expect(s.delayTurns).toBe(0);
    expect(s.halvesTargetShield).toBe(false);
    expect(s.selfShield).toBe(0);
  });
});

describe("form: Val (wave)", () => {
  it("hits now and only half-counts the target's shield", () => {
    const s = stats("wave", "frost");
    expect(s.hits).toEqual([forms.wave.damage]);
    expect(s.halvesTargetShield).toBe(true);
    expect(s.delayTurns).toBe(0);
  });
});

describe("form: Puls (pulse)", () => {
  it("hits at the next turn's attack phase, volley included", () => {
    const s = stats("pulse", "fire", ["volley"]);
    expect(s.delayTurns).toBe(1);
    expect(s.hits).toEqual([forms.pulse.damage, effects.volley.secondHitDamage]);
  });
});

describe("form: Orbită (orbit)", () => {
  it("is a light hit plus a shield on the caster", () => {
    const s = stats("orbit", "fire");
    expect(s.hits).toEqual([forms.orbit.damage]);
    expect(s.selfShield).toBe(forms.orbit.selfShield);
    expect(s.shieldDurationTurns).toBe(catalog.rules.shieldDurationTurns);
  });
});

describe("element: Foc (fire)", () => {
  it("makes ordinary shields, not ice shields", () => {
    expect(stats("orbit", "fire").selfShieldIsIce).toBe(false);
  });
});

describe("element: Ger (frost)", () => {
  it("turns the caster's shields into ice shields", () => {
    expect(stats("orbit", "frost").selfShieldIsIce).toBe(true);
    expect(stats("projectile", "frost").selfShieldIsIce).toBe(false);
  });
});

describe("effect: Explozie (explosion)", () => {
  it("adds its bonus to the first hit only and breaks ice shields", () => {
    const s = stats("projectile", "fire", ["explosion", "volley"]);
    expect(s.hits).toEqual([
      forms.projectile.damage + effects.explosion.bonusDamage,
      effects.volley.secondHitDamage,
    ]);
    expect(s.breaksIceShield).toBe(true);
    expect(stats("projectile", "fire").breaksIceShield).toBe(false);
  });
});

describe("effect: Arsură (burn)", () => {
  it("burns for its damage per turn and duration, and an ice shield puts it out", () => {
    expect(stats("projectile", "fire", ["burn"]).overTime).toEqual([
      {
        source: "burn",
        damagePerTurn: effects.burn.damagePerTurn,
        durationTurns: effects.burn.durationTurns,
        extinguishedByIceShield: true,
      },
    ]);
  });
});

describe("effect: Bazin (pool)", () => {
  it("lingers on the ground and cannot be put out", () => {
    expect(stats("projectile", "fire", ["pool"]).overTime).toEqual([
      {
        source: "pool",
        damagePerTurn: effects.pool.damagePerTurn,
        durationTurns: effects.pool.durationTurns,
        extinguishedByIceShield: false,
      },
    ]);
  });

  it("coexists with Arsură", () => {
    const sources = stats("projectile", "fire", ["burn", "pool"]).overTime.map((d) => d.source);
    expect(sources).toEqual(["burn", "pool"]);
  });
});

describe("effect: Încetinire (slow)", () => {
  it("costs the target mana at its next regeneration", () => {
    expect(stats("projectile", "frost", ["slow"]).manaPenalty).toBe(effects.slow.manaPenalty);
    expect(stats("projectile", "frost").manaPenalty).toBe(0);
  });
});

describe("effect: Scut (shield)", () => {
  it("adds to the orbit's own shield", () => {
    expect(stats("orbit", "frost", ["shield"]).selfShield).toBe(
      forms.orbit.selfShield + effects.shield.absorb,
    );
    expect(stats("projectile", "frost", ["shield"]).selfShield).toBe(effects.shield.absorb);
  });
});

describe("effect: Străpungere (pierce)", () => {
  it("makes the hits ignore the target's shield", () => {
    expect(stats("wave", "frost", ["pierce"]).piercesShield).toBe(true);
    expect(stats("wave", "frost").piercesShield).toBe(false);
  });
});

describe("effect: Rafală (volley)", () => {
  it("adds a separate second hit", () => {
    const s = stats("orbit", "frost", ["volley"]);
    expect(s.hits).toEqual([forms.orbit.damage, effects.volley.secondHitDamage]);
    expect(s.directDamage).toBe(forms.orbit.damage + effects.volley.secondHitDamage);
  });
});

describe("effect: Eschivă (dodge)", () => {
  it("marks the spell as dodging", () => {
    expect(stats("projectile", "fire", ["dodge"]).dodge).toBe(true);
    expect(stats("projectile", "fire").dodge).toBe(false);
  });
});
