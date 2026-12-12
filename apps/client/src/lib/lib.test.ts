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
import { extractRoomCode, filterRoomCode, ROOM_CODE_LETTERS, spokenRoomCode } from "./room-code";
import { ROUTES, routeFrom } from "./routes";
import { serverUrl } from "./server-url";

describe("routeFrom", () => {
  it("reads the screen from the hash and falls back to the entry", () => {
    expect(routeFrom("#/lobby")).toBe("lobby");
    expect(routeFrom("#grimoar")).toBe("grimoar");
    expect(routeFrom("#/lupta/ABCDE")).toBe("lupta");
    expect(routeFrom("")).toBe("intrare");
    expect(routeFrom("#/altceva")).toBe("intrare");
    expect(ROUTES).toContain("ui-lab");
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
