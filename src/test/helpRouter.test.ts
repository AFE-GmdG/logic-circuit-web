import { describe, expect, it } from "vitest";

import {
  APP_SETTINGS_STORAGE_KEY,
  buildHelpHash,
  normalizeHelpLanguage,
  parseHelpHash,
  resolveInitialHelpLanguage,
  resolveRelativeHelpLink,
  sanitizeHelpPath,
} from "../help/helpRouter";

describe("helpRouter", () => {
  it("normalizes supported language codes and regional variants", () => {
    expect(normalizeHelpLanguage("de")).toBe("de");
    expect(normalizeHelpLanguage("DE-de")).toBe("de");
    expect(normalizeHelpLanguage("en_US")).toBe("en");
    expect(normalizeHelpLanguage("fr")).toBeNull();
    expect(normalizeHelpLanguage("")).toBeNull();
    expect(normalizeHelpLanguage(null)).toBeNull();
  });

  it("sanitizes help paths and removes traversal segments", () => {
    expect(sanitizeHelpPath("/getting-started/overview.md")).toBe("getting-started/overview");
    expect(sanitizeHelpPath("..\\secret\\../editor/wiring")).toBe("secret/editor/wiring");
    expect(sanitizeHelpPath("///")).toBe("");
  });

  it("parses hash routes with optional language prefix and section anchor", () => {
    expect(parseHelpHash("#/de/getting-started/overview#shortcuts")).toEqual({
      language: "de",
      path: "getting-started/overview",
      anchor: "shortcuts",
    });

    expect(parseHelpHash("#getting-started/overview#install")).toEqual({
      path: "getting-started/overview",
      anchor: "install",
    });

    expect(parseHelpHash("#/en")).toEqual({
      language: "en",
      path: "",
      anchor: undefined,
    });

    expect(parseHelpHash("")).toEqual({ path: "" });
  });

  it("builds canonical hash URLs", () => {
    expect(buildHelpHash({
      language: "de",
      path: "getting-started/overview",
      anchor: "shortcuts",
    })).toBe("#/de/getting-started/overview#shortcuts");

    expect(buildHelpHash({
      path: "editor/wiring",
      anchor: "rubberbanding",
    })).toBe("#editor/wiring#rubberbanding");

    expect(buildHelpHash({
      language: "en",
      path: "",
    })).toBe("#/en");
  });

  it("resolves initial language by priority: hash > query > storage > browser > default", () => {
    const storageDe = {
      getItem: (key: string) => (
        key === APP_SETTINGS_STORAGE_KEY ? JSON.stringify({ language: "de" }) : null
      ),
    };
    const storageAuto = {
      getItem: (key: string) => (
        key === APP_SETTINGS_STORAGE_KEY ? JSON.stringify({ language: "auto" }) : null
      ),
    };

    expect(resolveInitialHelpLanguage({
      hash: "#/en/getting-started/overview",
      search: "?lang=de",
      storage: storageDe,
      browserLanguages: ["de-DE"],
    })).toBe("en");

    expect(resolveInitialHelpLanguage({
      hash: "#getting-started/overview",
      search: "?lang=de",
      storage: null,
      browserLanguages: ["en-US"],
    })).toBe("de");

    expect(resolveInitialHelpLanguage({
      hash: "",
      search: "",
      storage: storageDe,
      browserLanguages: ["en-US"],
    })).toBe("de");

    expect(resolveInitialHelpLanguage({
      hash: "",
      search: "",
      storage: storageAuto,
      browserLanguages: ["de-AT", "en-US"],
    })).toBe("de");

    expect(resolveInitialHelpLanguage({
      hash: "",
      search: "",
      storage: null,
      browserLanguages: ["fr-FR"],
    })).toBe("en");
  });

  it("resolves external, same-page anchor, and relative markdown links", () => {
    expect(resolveRelativeHelpLink("https://example.com/docs", "getting-started/overview", "de")).toEqual({
      external: true,
      href: "https://example.com/docs",
    });

    expect(resolveRelativeHelpLink("#shortcuts", "getting-started/overview", "de")).toEqual({
      external: false,
      href: "#/de/getting-started/overview#shortcuts",
    });

    expect(resolveRelativeHelpLink("./quickstart.md", "getting-started/overview", "de")).toEqual({
      external: false,
      href: "#/de/getting-started/quickstart",
    });

    expect(resolveRelativeHelpLink("../editor/wiring.md#rubberbanding", "getting-started/overview", "en")).toEqual({
      external: false,
      href: "#/en/editor/wiring#rubberbanding",
    });
  });
});
