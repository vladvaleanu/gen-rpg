import { describe, expect, it } from "vitest";
import { applyTheme, themeVariables } from "../theme/apply";
import { colors } from "../theme/tokens";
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

describe("the theme", () => {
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
