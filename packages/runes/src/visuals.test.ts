import { describe, expect, it } from "vitest";
import { allowedVisuals, defaultVisuals, isAllowedVisual, repairVisuals } from "./visuals";

describe("allowedVisuals", () => {
  it("ties shapes and motions to the form", () => {
    const pulse = allowedVisuals({ form: "pulse", element: "fire", effects: [] });
    expect(pulse.motions).toEqual(["delayed"]);
    expect(pulse.shapes).toEqual(["sphere", "column"]);
    expect(allowedVisuals({ form: "orbit", element: "fire", effects: [] }).shapes).toEqual([
      "orbitalRing",
    ]);
  });

  it("requires an explosive impact when the spell has Explozie", () => {
    expect(
      allowedVisuals({ form: "projectile", element: "fire", effects: ["explosion"] }).impacts,
    ).toEqual(["explosion", "groundEruption"]);
  });

  it("offers freeze only to frost and the lingering pool only with Bazin", () => {
    const fire = allowedVisuals({ form: "projectile", element: "fire", effects: [] }).impacts;
    const frost = allowedVisuals({ form: "projectile", element: "frost", effects: [] }).impacts;
    const pool = allowedVisuals({ form: "projectile", element: "fire", effects: ["pool"] }).impacts;
    expect(fire).not.toContain("freeze");
    expect(frost).toContain("freeze");
    expect(fire).not.toContain("lingeringPool");
    expect(pool).toContain("lingeringPool");
  });
});

describe("repairVisuals", () => {
  const spell = { form: "projectile", element: "fire", effects: ["explosion"] } as const;

  it("keeps allowed layers untouched", () => {
    const chosen = { shape: "lance", motion: "arc", impact: "groundEruption" } as const;
    expect(repairVisuals(spell, chosen)).toEqual({ visual: chosen, repaired: false });
  });

  it("replaces only the layers the runes do not allow", () => {
    const result = repairVisuals(spell, { shape: "orbitalRing", motion: "arc", impact: "freeze" });
    expect(result.visual).toEqual({ shape: "lance", motion: "arc", impact: "explosion" });
    expect(result.repaired).toBe(true);
  });

  it("fills missing layers with defaults", () => {
    expect(repairVisuals(spell, undefined).visual).toEqual(defaultVisuals(spell));
    expect(isAllowedVisual(spell, defaultVisuals(spell))).toBe(true);
  });
});
