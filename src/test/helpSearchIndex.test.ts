import { describe, expect, it } from "vitest";

import {
  extractMarkdownHeadings,
  findManifestTrail,
  getAdjacentManifestNodes,
  searchIndexedPages,
  slugifyHeading,
  stripMarkdownForSearch,
  type IndexedHelpPage,
} from "../help/helpSearchIndex";
import type { HelpManifestNode } from "../help/types";

const SAMPLE_TREE: readonly HelpManifestNode[] = [
  {
    id: "getting-started",
    title: { de: "Erste Schritte", en: "Getting Started" },
    children: [
      {
        id: "overview",
        title: { de: "Überblick", en: "Overview" },
        path: "getting-started/overview",
      },
      {
        id: "quickstart",
        title: { de: "Schnellstart", en: "Quick Start" },
        path: "getting-started/quickstart",
      },
    ],
  },
  {
    id: "editor",
    title: { de: "Editor", en: "Editor" },
    children: [
      {
        id: "controls",
        title: { de: "Steuerung", en: "Controls" },
        children: [
          {
            id: "shortcuts",
            title: { de: "Tastaturkürzel", en: "Keyboard Shortcuts" },
            path: "editor/shortcuts",
          },
        ],
      },
    ],
  },
];

describe("helpSearchIndex", () => {
  it("slugifies headings and extracts h2-h4 while skipping fenced code blocks", () => {
    expect(slugifyHeading("Architektur-Ablauf (Online-Hilfe)")).toBe("architektur-ablauf-online-hilfe");

    const markdown = [
      "# Ignored H1",
      "## Kernfunktionen",
      "Text here.",
      "```markdown",
      "## Not A Heading",
      "### Also Ignored",
      "```",
      "### Details",
      "#### Subdetails",
      "### Details",
    ].join("\n");

    expect(extractMarkdownHeadings(markdown)).toEqual([
      { level: 2, text: "Kernfunktionen", id: "kernfunktionen" },
      { level: 3, text: "Details", id: "details" },
      { level: 4, text: "Subdetails", id: "subdetails" },
      { level: 3, text: "Details", id: "details-1" },
    ]);
  });

  it("finds nested manifest trails and adjacent prev/next pages", () => {
    const trail = findManifestTrail(SAMPLE_TREE, "editor/shortcuts");
    expect(trail.map((node) => node.id)).toEqual(["editor", "controls", "shortcuts"]);

    expect(getAdjacentManifestNodes(SAMPLE_TREE, "getting-started/overview")).toEqual({
      prev: null,
      next: expect.objectContaining({ id: "quickstart" }),
    });

    expect(getAdjacentManifestNodes(SAMPLE_TREE, "getting-started/quickstart")).toEqual({
      prev: expect.objectContaining({ id: "overview" }),
      next: expect.objectContaining({ id: "shortcuts" }),
    });

    expect(getAdjacentManifestNodes(SAMPLE_TREE, "editor/shortcuts")).toEqual({
      prev: expect.objectContaining({ id: "quickstart" }),
      next: null,
    });
  });

  it("strips markdown syntax and ranks search hits with contextual snippets", () => {
    const plain = stripMarkdownForSearch("## Titel\nNutze **Rubberbanding** im [Editor](./editor.md).\n```js\nconst x = 1;\n```");
    expect(plain).toBe("Titel Nutze Rubberbanding im Editor .");

    const pages: readonly IndexedHelpPage[] = [
      {
        path: "getting-started/overview",
        title: "Überblick",
        headings: ["Kernfunktionen"],
        plainText: "Willkommen. Hier wird Rubberbanding kurz erwähnt.",
      },
      {
        path: "editor/wiring",
        title: "Leitungen & Rubberbanding",
        headings: ["Auto-Routing"],
        plainText: "Mit Rubberbanding bleiben Leitungen beim Verschieben verbunden.",
      },
    ];

    const hits = searchIndexedPages(pages, "rubberbanding");
    expect(hits).toHaveLength(2);
    expect(hits[0].path).toBe("editor/wiring");
    expect(hits[0].snippet.toLowerCase()).toContain("rubberbanding");

    expect(searchIndexedPages(pages, "unbekannteswort")).toEqual([]);
  });

  it("extracts custom {#id} anchors cleanly from headings and strips them from search text", () => {
    const markdown = [
      "## Eigenschaften-Dialog {#properties-dialog}",
      "### Optionen {#options}",
      "#### Speicherinspektor {#memory-inspector}",
    ].join("\n");

    expect(extractMarkdownHeadings(markdown)).toEqual([
      { level: 2, text: "Eigenschaften-Dialog", id: "properties-dialog" },
      { level: 3, text: "Optionen", id: "options" },
      { level: 4, text: "Speicherinspektor", id: "memory-inspector" },
    ]);

    expect(stripMarkdownForSearch(markdown)).toBe("Eigenschaften-Dialog Optionen Speicherinspektor");
  });
});
