import { describe, expect, it } from "vitest";
import { applyTheme, kebab, themeVariables } from "../theme/apply";
import {
  colors,
  elevation,
  fonts,
  layers,
  motion,
  opacity,
  radii,
  reducedMotion,
  sizes,
  space,
} from "../theme/tokens";
import { type FlowState, nextStep, redirectFor, screenOfPhase } from "./flow";
import { nameProblem } from "./player-name";
import { readyAt, settleAt, settleMs } from "./ritual";
import { extractRoomCode, filterRoomCode, ROOM_CODE_LETTERS, spokenRoomCode } from "./room-code";
import { roomFailure } from "./room-errors";
import { hashOf, inviteLink, ROUTES, routeFrom } from "./routes";
import { serverUrl } from "./server-url";

describe("routeFrom", () => {
  it("reads the screen from the hash and falls back to the entry", () => {
    expect(routeFrom("#/lobby")).toEqual({ route: "lobby" });
    expect(routeFrom("#grimoar")).toEqual({ route: "grimoar" });
    expect(routeFrom("")).toEqual({ route: "intrare" });
    expect(routeFrom("#/altceva")).toEqual({ route: "intrare" });
    expect(ROUTES).toContain("ui-lab");
    expect(routeFrom("#/scena-lab")).toEqual({ route: "scena-lab" });
  });

  it("keeps the argument after the screen's name, such as an invitation's code", () => {
    expect(routeFrom("#/lobby/KVRTM")).toEqual({ route: "lobby", param: "KVRTM" });
    expect(routeFrom("#/lupta/ABCDE")).toEqual({ route: "lupta", param: "ABCDE" });
    expect(routeFrom("#/lobby/")).toEqual({ route: "lobby" });
    expect(routeFrom("#/lobby/a%20b")).toEqual({ route: "lobby", param: "a b" });
    expect(routeFrom("#/lobby/%E0%A4%A")).toEqual({ route: "lobby", param: "%E0%A4%A" });
    expect(routeFrom("#/altceva/KVRTM")).toEqual({ route: "intrare" });
  });

  it("writes the hash back, and the invitation link from the page's address", () => {
    expect(hashOf("lobby")).toBe("#/lobby");
    expect(hashOf("lobby", "KVRTM")).toBe("#/lobby/KVRTM");
    expect(routeFrom(hashOf("lobby", "KVRTM"))).toEqual({ route: "lobby", param: "KVRTM" });
    const location = { origin: "https://arena-de-cenusa.up.railway.app", pathname: "/" };
    const link = inviteLink(location, "KVRTM");
    expect(link).toBe("https://arena-de-cenusa.up.railway.app/#/lobby/KVRTM");
    expect(extractRoomCode(link)).toBe("KVRTM");
  });
});

describe("the flow between screens", () => {
  const state = (overrides: Partial<FlowState>): FlowState => ({
    at: { route: "intrare" },
    hasPlayer: true,
    hasClass: true,
    phase: null,
    finished: false,
    ...overrides,
  });

  it("sends a stranger to the entry and keeps the invitation's code", () => {
    expect(redirectFor(state({ at: { route: "intrare" }, hasPlayer: false }))).toBeNull();
    expect(redirectFor(state({ at: { route: "clasa" }, hasPlayer: false }))).toEqual({
      to: { route: "intrare" },
    });
    expect(
      redirectFor(state({ at: { route: "lobby", param: "KVRTM" }, hasPlayer: false })),
    ).toEqual({ to: { route: "intrare" }, invite: "KVRTM" });
    expect(redirectFor(state({ at: { route: "lobby", param: "KVRTM" }, hasClass: false }))).toEqual(
      { to: { route: "clasa" }, invite: "KVRTM" },
    );
    expect(redirectFor(state({ at: { route: "lobby", param: "KVRTM" } }))).toBeNull();
    // The Grimoire keeps a player's spells for a class: both come first.
    expect(redirectFor(state({ at: { route: "grimoar" }, hasPlayer: false }))).toEqual({
      to: { route: "intrare" },
    });
    expect(redirectFor(state({ at: { route: "grimoar" }, hasClass: false }))).toEqual({
      to: { route: "clasa" },
    });
    expect(redirectFor(state({ at: { route: "grimoar" } }))).toBeNull();
  });

  it("keeps the room's screens for a room, and the result for a finished match", () => {
    for (const route of ["pregatire", "lupta", "rezultat"] as const) {
      expect(redirectFor(state({ at: { route } }))).toEqual({ to: { route: "lobby" } });
    }
    expect(redirectFor(state({ at: { route: "lobby" }, phase: "preparing" }))).toEqual({
      to: { route: "pregatire" },
    });
    expect(redirectFor(state({ at: { route: "pregatire" }, phase: "choosing" }))).toEqual({
      to: { route: "lupta" },
    });
    expect(redirectFor(state({ at: { route: "lupta" }, phase: "resolving" }))).toBeNull();
    expect(redirectFor(state({ at: { route: "lupta" }, phase: "finished" }))).toBeNull();
    expect(
      redirectFor(state({ at: { route: "lupta" }, phase: "finished", finished: true })),
    ).toEqual({ to: { route: "rezultat" } });
    expect(redirectFor(state({ at: { route: "rezultat" }, finished: true }))).toBeNull();
    expect(redirectFor(state({ at: { route: "grimoar" }, phase: "waiting" }))).toEqual({
      to: { route: "lobby" },
    });
    expect(redirectFor(state({ at: { route: "ui-lab" }, phase: "choosing" }))).toBeNull();
    expect(redirectFor(state({ at: { route: "scena-lab" }, phase: "choosing" }))).toBeNull();
    expect(redirectFor(state({ at: { route: "scena-lab" }, hasPlayer: false }))).toBeNull();
  });

  it("names the screen of each phase and the step after the entry or the class", () => {
    expect(
      ["waiting", "preparing", "choosing", "resolving", "finished"].map(screenOfPhase),
    ).toEqual(["lobby", "pregatire", "lupta", "lupta", "rezultat"]);
    expect(nextStep(false, "KVRTM")).toEqual({ route: "clasa" });
    expect(nextStep(true, null)).toEqual({ route: "lobby" });
    expect(nextStep(true, "KVRTM")).toEqual({ route: "lobby", param: "KVRTM" });
  });
});

describe("the player's name", () => {
  it("takes 3–16 characters after trimming: letters, digits, space, - and _", () => {
    expect(nameProblem("  Mara ")).toBeNull();
    expect(nameProblem("Ștefan-Țepeș_2")).toBeNull();
    expect(nameProblem("Ma")).toBe("tooShort");
    expect(nameProblem("   ")).toBe("tooShort");
    expect(nameProblem("a".repeat(17))).toBe("tooLong");
    expect(nameProblem(`  ${"a".repeat(16)}  `)).toBeNull();
    expect(nameProblem("Mara!")).toBe("characters");
  });
});

describe("room failures", () => {
  it("reads the matchmaker's answer into the lobby's hand-written cases", () => {
    expect(roomFailure(new Error('room "KVRTM" not found'))).toBe("notFound");
    expect(roomFailure(new Error('room "KVRTM" is locked'))).toBe("full");
    expect(roomFailure(new Error("room_full"))).toBe("full");
    expect(roomFailure(new Error('room "KVRTM" has been disposed.'))).toBe("closed");
    expect(roomFailure(new Error("unknown_player"))).toBe("unknownPlayer");
    expect(roomFailure(new TypeError("Failed to fetch"))).toBe("unreachable");
    expect(roomFailure("offline")).toBe("unreachable");
  });
});

describe("serverUrl", () => {
  it("is the page's own origin in production and port 2567 in development", () => {
    const location = {
      origin: "https://arena-de-cenusa.up.railway.app",
      hostname: "arena-de-cenusa.up.railway.app",
    };
    expect(serverUrl(location, false)).toBe("https://arena-de-cenusa.up.railway.app");
    expect(serverUrl({ origin: "http://localhost:5173", hostname: "localhost" }, true)).toBe(
      "http://localhost:2567",
    );
  });
});

describe("room codes", () => {
  it("keep the alphabet without O and I, in capitals, at most 5 letters", () => {
    expect(ROOM_CODE_LETTERS).toHaveLength(24);
    expect(ROOM_CODE_LETTERS).not.toMatch(/[OI]/);
    expect(filterRoomCode("kv-r0t im")).toBe("KVRTM");
    expect(filterRoomCode("abcdefgh")).toBe("ABCDE");
    expect(filterRoomCode("oi01")).toBe("");
  });

  it("take the code out of a pasted link", () => {
    expect(extractRoomCode("https://arena-de-cenusa.up.railway.app/#/lupta/KVRTM")).toBe("KVRTM");
    expect(extractRoomCode("  kvrtm ")).toBe("KVRTM");
    expect(extractRoomCode("k v r")).toBe("KVR");
    expect(spokenRoomCode("KVRTM")).toBe("K V R T M");
  });
});

describe("the theme", () => {
  it("turns the scales, motion and surfaces into CSS variables too", () => {
    const variables = themeVariables();
    expect(variables["--space-4"]).toBe(`${space[4]}px`);
    expect(variables["--radius-md"]).toBe(`${radii.md}px`);
    expect(variables["--size-control-large"]).toBe(`${sizes.controlLarge}px`);
    expect(variables["--border-focus-offset"]).toBe("2px");
    expect(variables["--opacity-disabled"]).toBe(String(opacity.disabled));
    expect(variables["--type-title-md"]).toBe(`700 20px/1.2 ${fonts.display.stack}`);
    expect(variables["--type-code-tracking"]).toBe("0.12em");
    expect(variables["--type-body-tracking"]).toBe("normal");
    expect(variables["--dur-hover"]).toBe(`${motion.ui.hoverMs}ms`);
    expect(variables["--dur-circle-turn"]).toBe(`${motion.circleTurnMs}ms`);
    expect(variables["--dur-reduced-fade"]).toBe(`${reducedMotion.fadeMs}ms`);
    expect(variables["--ease-liquid"]).toBe(motion.easing.liquid);
    expect(variables["--shadow-float"]).toBe(elevation[3].shadow);
    expect(variables["--layer-tooltip"]).toBe(String(layers.tooltip));
    expect(variables["--panel-overlay"]).toBe("rgba(21, 17, 29, 0.9)");
    expect(variables["--panel-dock"]).toBe("rgba(21, 17, 29, 0.94)");
    expect(kebab("controlLarge")).toBe("control-large");
  });

  it("turns every color token and font role into a CSS variable", () => {
    const variables = themeVariables();
    expect(variables["--gold"]).toBe(colors.gold);
    expect(variables["--font-display"]).toContain("Cinzel");
    const set: Record<string, string> = {};
    applyTheme({
      style: {
        setProperty: (name: string, value: string) => {
          set[name] = value;
        },
      },
    } as unknown as HTMLElement);
    expect(Object.keys(set)).toHaveLength(Object.keys(variables).length);
  });
});

describe("the ritual's clock", () => {
  it("lets the ink run first, then settles the runes, never ending under the minimum", () => {
    // An answer from the cache, at once: the ink still runs, then every rune settles.
    const from = settleAt(0);
    expect(from).toBe(motion.inkMs);
    expect(readyAt(from, 3, 13)).toBe(motion.inkMs + 4 * motion.runePlacementStaggerMs);
    expect(readyAt(from, 0, 0)).toBeGreaterThanOrEqual(motion.ritual.min);
    // A slow answer: the runes settle after it, one by one, and the name writes itself.
    expect(readyAt(settleAt(3000), 4, 13)).toBe(3000 + 5 * motion.runePlacementStaggerMs);
    expect(settleMs(1, 40)).toBe(40 * motion.ui.nameLetterMs);
    expect(settleMs(0, 0)).toBe(motion.ui.balanceFillMs);
  });
});
