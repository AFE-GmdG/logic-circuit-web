import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { describe, expect, it } from "vitest";

import MarkdownRenderer from "../help/components/markdownRenderer";

describe("MarkdownRenderer", () => {
  it("strips {#custom-id} markers from headings and applies them as id attributes", () => {
    const markdown = [
      "## Eigenschaften-Dialog {#properties-dialog}",
      "",
      "Inhalt zum Dialog.",
      "",
      "## Reguläre Überschrift",
      "",
      "Normaler Text.",
    ].join("\n");

    const html = renderToStaticMarkup(
      <MarkdownRenderer
        markdown={markdown}
        helpLanguage="de"
        currentDocPath="editor/interface"
      />,
    );

    expect(html).toContain("<h2 id=\"properties-dialog\" class=\"md-heading\">Eigenschaften-Dialog");
    expect(html).not.toContain("{#properties-dialog}");
    expect(html).toContain("<h2 id=\"reguläre-überschrift\" class=\"md-heading\">Reguläre Überschrift");
  });

  it("resolves help image paths under ./help/ and applies lazy loading", () => {
    const markdown = "![Schaltungsname](png/editor/circuit-name.png)";
    const html = renderToStaticMarkup(
      <MarkdownRenderer
        markdown={markdown}
        helpLanguage="de"
        currentDocPath="editor/interface"
      />,
    );

    expect(html).toContain("<img class=\"md-image\" src=\"./help/png/editor/circuit-name.png\" alt=\"Schaltungsname\" loading=\"lazy\"/>");
  });

  it("renders GitHub-style callout alerts (TIP, INFO/NOTE, WARNING, ERROR/CAUTION) with SVG icons", () => {
    const markdown = [
      "> [!TIP]",
      "> Schalter direkt anklicken.",
      "",
      "> [!INFO] Wichtige Info.",
      "",
      "> [!WARNING] Auf Kurzschluss achten.",
      "",
      "> [!ERROR] Ungültige Verbindung.",
    ].join("\n");

    const html = renderToStaticMarkup(
      <MarkdownRenderer
        markdown={markdown}
        helpLanguage="de"
        currentDocPath="quests/safety-interlock"
      />,
    );

    expect(html).toContain("data-callout=\"tip\"");
    expect(html).toContain("Tipp");
    expect(html).toContain("data-callout=\"info\"");
    expect(html).toContain("Hinweis");
    expect(html).toContain("data-callout=\"warning\"");
    expect(html).toContain("Warnung");
    expect(html).toContain("data-callout=\"error\"");
    expect(html).toContain("Achtung");
    expect(html).toContain("<svg");
    expect(html).not.toContain("[!TIP]");
    expect(html).not.toContain("[!INFO]");
    expect(html).not.toContain("[!WARNING]");
    expect(html).not.toContain("[!ERROR]");
  });

  it("keeps standard blockquotes without callout markers unchanged", () => {
    const html = renderToStaticMarkup(
      <MarkdownRenderer
        markdown="> Ein normales Zitat."
        helpLanguage="en"
        currentDocPath="getting-started/overview"
      />,
    );

    expect(html).toContain("<blockquote>");
    expect(html).toContain("<p>Ein normales Zitat.</p>");
    expect(html).not.toContain("data-callout=\"");
  });
});
