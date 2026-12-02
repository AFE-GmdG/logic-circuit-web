import fs from "node:fs";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import {
  buildHelpUrl,
  HELP_CONTEXT_TARGETS,
  HELP_WINDOW_NAME,
  openContextualHelp,
  openHelp,
} from "../utils/openHelp";

import { flattenManifestNodes } from "../help/helpLoader";
import type { HelpManifest } from "../help/types";

describe("openHelp", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("builds relative GH-Pages compatible URLs with optional path, anchor, and language", () => {
    expect(buildHelpUrl()).toBe("./help.html");
    expect(buildHelpUrl("getting-started/overview")).toBe("./help.html#getting-started/overview");
    expect(buildHelpUrl("reference/tools", "truth-table")).toBe("./help.html#reference/tools#truth-table");
    expect(buildHelpUrl("editor/interface", "options", "DE")).toBe("./help.html#/de/editor/interface#options");
    expect(buildHelpUrl("..\\secret\\../editor/shortcuts.md", "#nav")).toBe("./help.html#secret/editor/shortcuts#nav");
  });

  it("opens the help URL in a reused help window", () => {
    const openMock = vi.fn();
    vi.stubGlobal("window", { open: openMock });

    openHelp("getting-started/quickstart", "simulation");
    expect(openMock).toHaveBeenCalledWith("./help.html#getting-started/quickstart#simulation", HELP_WINDOW_NAME);

    openContextualHelp("truthTable");
    expect(openMock).toHaveBeenCalledWith("./help.html#reference/tools#truth-table", HELP_WINDOW_NAME);
  });

  it("maps every contextual help target to an existing manifest entry and DE/EN markdown file", () => {
    const helpDir = path.resolve(process.cwd(), "public/help");
    const manifestRaw = fs.readFileSync(path.join(helpDir, "manifest.json"), "utf-8");
    const manifest = JSON.parse(manifestRaw) as HelpManifest;
    const manifestPaths = new Set(
      flattenManifestNodes(manifest.tree)
        .map((node) => node.path)
        .filter((p): p is string => typeof p === "string" && p.length > 0),
    );

    for (const target of Object.values(HELP_CONTEXT_TARGETS)) {
      expect(manifestPaths.has(target.path)).toBe(true);
      expect(fs.existsSync(path.join(helpDir, "de", `${target.path}.md`))).toBe(true);
      expect(fs.existsSync(path.join(helpDir, "en", `${target.path}.md`))).toBe(true);
    }
  });
});
