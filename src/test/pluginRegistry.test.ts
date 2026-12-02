import React from "react";

import { describe, expect, it } from "vitest";

import {
  getMarkdownPlugin,
  listRegisteredMarkdownPlugins,
  parsePluginParams,
  registerMarkdownPlugin,
  unregisterMarkdownPlugin,
  type MarkdownPluginProps,
} from "../help/plugins/pluginRegistry";

describe("pluginRegistry", () => {
  it("registers mermaid plugin by default", () => {
    expect(getMarkdownPlugin("mermaid")).not.toBeNull();
    expect(getMarkdownPlugin("MERMAID")).not.toBeNull();
    expect(listRegisteredMarkdownPlugins()).toContain("mermaid");
  });

  it("registers, resolves, and unregisters custom plugins case-insensitively", () => {
    const DummyPlugin = ({ rawContent }: MarkdownPluginProps) => React.createElement(
      "div",
      null,
      rawContent,
    );

    registerMarkdownPlugin("Circuit-Sandbox", DummyPlugin);
    expect(getMarkdownPlugin("circuit-sandbox")).toBe(DummyPlugin);
    expect(getMarkdownPlugin("CIRCUIT-SANDBOX")).toBe(DummyPlugin);

    unregisterMarkdownPlugin("circuit-sandbox");
    expect(getMarkdownPlugin("circuit-sandbox")).toBeNull();
  });

  it("parses key-value parameters with quotes, comments, and colons in values", () => {
    const raw = [
      "# Kommentar wird ignoriert",
      "src: ./circuits/full-adder.lcweb",
      "height: \"360px\"",
      "subcircuit: 'FullAdder'",
      "title: Addierer: 1-Bit",
      "",
      "invalid-line-without-colon",
    ].join("\n");

    expect(parsePluginParams(raw)).toEqual({
      src: "./circuits/full-adder.lcweb",
      height: "360px",
      subcircuit: "FullAdder",
      title: "Addierer: 1-Bit",
    });
  });

  it("returns empty object for empty or comment-only parameter blocks", () => {
    expect(parsePluginParams("")).toEqual({});
    expect(parsePluginParams("# only a comment\n   \n")).toEqual({});
  });
});
