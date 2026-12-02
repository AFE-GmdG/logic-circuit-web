import { afterEach, describe, expect, it, vi } from "vitest";

import {
  findFirstManifestPath,
  flattenManifestNodes,
  HelpDocumentNotFoundError,
  isHtmlFallbackResponse,
  loadHelpDocument,
  loadHelpManifest,
} from "../help/helpLoader";
import type { HelpManifestNode } from "../help/types";

describe("helpLoader", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("detects Vite HTML fallback responses", () => {
    const htmlHeaderResponse = new Response("<html></html>", {
      status: 200,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
    expect(isHtmlFallbackResponse(htmlHeaderResponse, "# Title")).toBe(true);

    const htmlBodyResponse = new Response("<!DOCTYPE html><html></html>", {
      status: 200,
      headers: { "content-type": "text/plain" },
    });
    expect(isHtmlFallbackResponse(htmlBodyResponse, "<!DOCTYPE html><html></html>")).toBe(true);

    const mdResponse = new Response("# Title", {
      status: 200,
      headers: { "content-type": "text/markdown" },
    });
    expect(isHtmlFallbackResponse(mdResponse, "# Title")).toBe(false);
  });

  it("loads and validates manifest.json", async () => {
    const manifestPayload = {
      defaultPath: "/getting-started/overview.md",
      languages: ["de", "en"],
      defaultLanguage: "en",
      tree: [
        {
          id: "getting-started",
          title: { de: "Erste Schritte", en: "Getting Started" },
          children: [
            {
              id: "overview",
              title: { de: "Überblick", en: "Overview" },
              path: "getting-started/overview",
            },
          ],
        },
      ],
    };

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify(manifestPayload), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
      ),
    );

    const manifest = await loadHelpManifest("./help");
    expect(manifest.defaultPath).toBe("getting-started/overview");
    expect(manifest.languages).toEqual(["de", "en"]);
    expect(manifest.defaultLanguage).toBe("en");
    expect(manifest.tree).toHaveLength(1);
  });

  it("loads primary markdown document and falls back when requested language is missing", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response("Not found", { status: 404 }))
      .mockResolvedValueOnce(
        new Response("# English Fallback", {
          status: 200,
          headers: { "content-type": "text/markdown" },
        }),
      );
    vi.stubGlobal("fetch", fetchMock);

    const result = await loadHelpDocument("editor/wiring", "de", "en", "./help");
    expect(fetchMock).toHaveBeenNthCalledWith(1, "./help/de/editor/wiring.md");
    expect(fetchMock).toHaveBeenNthCalledWith(2, "./help/en/editor/wiring.md");
    expect(result).toEqual({
      path: "editor/wiring",
      requestedLanguage: "de",
      resolvedLanguage: "en",
      isFallback: true,
      markdown: "# English Fallback",
    });
  });

  it("throws HelpDocumentNotFoundError when neither primary nor fallback exists", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation(() => Promise.resolve(
        new Response("<!doctype html><html></html>", {
          status: 200,
          headers: { "content-type": "text/html" },
        }),
      )),
    );

    await expect(loadHelpDocument("missing/page", "de", "en", "./help")).rejects.toBeInstanceOf(
      HelpDocumentNotFoundError,
    );
  });

  it("finds first path and flattens manifest nodes", () => {
    const tree: readonly HelpManifestNode[] = [
      {
        id: "cat",
        title: { de: "Kategorie", en: "Category" },
        children: [
          {
            id: "topic",
            title: { de: "Thema", en: "Topic" },
            children: [
              {
                id: "page-1",
                title: { de: "Seite 1", en: "Page 1" },
                path: "cat/page-1",
              },
              {
                id: "page-2",
                title: { de: "Seite 2", en: "Page 2" },
                path: "cat/page-2",
              },
            ],
          },
        ],
      },
    ];

    expect(findFirstManifestPath(tree)).toBe("cat/page-1");
    expect(flattenManifestNodes(tree).map((node) => node.id)).toEqual(["page-1", "page-2"]);
  });
});
