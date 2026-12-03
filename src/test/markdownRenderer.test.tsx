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
});
