import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { describe, expect, it } from "vitest";

import { STATE_OFF, STATE_ON0, STATE_ON1 } from "../types/simulation/state";

import { parseInlineCircuitSymbol, parseSymbolRotation, parseSymbolState, resolveCircuitSymbolSpec } from "../help/plugins/circuitSymbolParser";
import CircuitSymbolPlugin, { InlineCircuitSymbol } from "../help/plugins/circuitSymbolPlugin";
import { getMarkdownPlugin } from "../help/plugins/pluginRegistry";

describe("circuitSymbolPlugin", () => {
  it("registers circuit-symbol in pluginRegistry", () => {
    expect(getMarkdownPlugin("circuit-symbol")).toBe(CircuitSymbolPlugin);
  });

  it("parses inline circuit-symbol syntax with key=value and quoted parameters", () => {
    expect(parseInlineCircuitSymbol("circuit-symbol:led color=green state=OFF")).toEqual({
      type: "led",
      color: "green",
      state: "OFF",
    });

    expect(parseInlineCircuitSymbol("circuit-symbol:nand inputs=3 caption='3-Input NAND'")).toEqual({
      type: "nand",
      inputs: "3",
      caption: "3-Input NAND",
    });

    expect(parseInlineCircuitSymbol("const x = 1;")).toBeNull();
  });

  it("parses simulation State values and resolves component specs", () => {
    expect(parseSymbolState("OFF")).toBe(STATE_OFF);
    expect(parseSymbolState("Z")).toBe(STATE_OFF);
    expect(parseSymbolState("ON0")).toBe(STATE_ON0);
    expect(parseSymbolState("0")).toBe(STATE_ON0);
    expect(parseSymbolState("ON1")).toBe(STATE_ON1);
    expect(parseSymbolState("1")).toBe(STATE_ON1);

    const ledSpec = resolveCircuitSymbolSpec({ type: "led", color: "green", state: "OFF" });
    expect(ledSpec.ok).toBe(true);
    if (ledSpec.ok) {
      expect(ledSpec.spec.type).toBe("led");
      expect(ledSpec.spec.color).toBe("green");
      expect(ledSpec.spec.ledState).toBe(STATE_OFF);
      expect(ledSpec.spec.isOn).toBe(false);
    }

    const unknownSpec = resolveCircuitSymbolSpec({ type: "nonexistent" });
    expect(unknownSpec.ok).toBe(false);

    const switchSpec = resolveCircuitSymbolSpec({ type: "switch" });
    expect(switchSpec.ok).toBe(true);
    if (switchSpec.ok) {
      expect(switchSpec.spec.type).toBe("button");
      expect(switchSpec.spec.isToggle).toBe(true);
    }
  });

  it("renders distinct SVG output for LED state=OFF vs state=ON1 and supports block + inline", () => {
    const offHtml = renderToStaticMarkup(
      <InlineCircuitSymbol
        params={{ type: "led", color: "green", state: "OFF" }}
        helpLanguage="de"
      />,
    );
    const onHtml = renderToStaticMarkup(
      <InlineCircuitSymbol
        params={{ type: "led", color: "green", state: "ON1" }}
        helpLanguage="de"
      />,
    );

    expect(offHtml).toContain("data-component=\"InlineCircuitSymbol\"");
    expect(offHtml).toContain("<svg");
    expect(onHtml).toContain("<svg");
    expect(offHtml).not.toBe(onHtml);

    const blockHtml = renderToStaticMarkup(
      <CircuitSymbolPlugin
        language="circuit-symbol"
        rawContent={"type: and\ninputs: 3\ncaption: 3-fach AND"}
        params={{ type: "and", inputs: "3", caption: "3-fach AND" }}
        helpLanguage="de"
        currentDocPath="getting-started/overview"
      />,
    );
    expect(blockHtml).toContain("data-component=\"CircuitSymbolPlugin\"");
    expect(blockHtml).toContain("3-fach AND");
    expect(blockHtml).toContain("<svg");

    const errorHtml = renderToStaticMarkup(
      <CircuitSymbolPlugin
        language="circuit-symbol"
        rawContent="type: unknown-gate"
        params={{ type: "unknown-gate" }}
        helpLanguage="en"
        currentDocPath="getting-started/overview"
      />,
    );
    expect(errorHtml).toContain("Could not render circuit symbol");
  });

  it("assigns unique gradient IDs to multiple lit LEDs on the same page", () => {
    const multiLedHtml = renderToStaticMarkup(
      <>
        <InlineCircuitSymbol params={{ type: "led", color: "red", state: "ON1" }} helpLanguage="de" />
        <InlineCircuitSymbol params={{ type: "led", color: "green", state: "ON1" }} helpLanguage="de" />
      </>,
    );

    const gradMatches = Array.from(multiLedHtml.matchAll(/id="(led-on-grad-[^"]+)"/g), (m) => m[1]);
    expect(gradMatches).toHaveLength(2);
    expect(gradMatches[0]).not.toBe("led-on-grad-def");
    expect(gradMatches[1]).not.toBe("led-on-grad-def");
    expect(gradMatches[0]).not.toBe(gradMatches[1]);
    expect(multiLedHtml).toContain("#FB0303");
    expect(multiLedHtml).toContain("#02FD02");
  });

  it("supports rotation and hover caption tooltips for inline and block symbols", () => {
    expect(parseSymbolRotation("90")).toBe(90);
    expect(parseSymbolRotation("down")).toBe(90);
    expect(parseSymbolRotation("180")).toBe(180);
    expect(parseSymbolRotation("left")).toBe(180);
    expect(parseSymbolRotation("-90")).toBe(270);
    expect(parseSymbolRotation("up")).toBe(270);
    expect(parseSymbolRotation(undefined)).toBe(0);

    const rotatedHtml = renderToStaticMarkup(
      <InlineCircuitSymbol
        params={{ type: "or", inputs: "8", rotate: "90", caption: "8-fach OR" }}
        helpLanguage="de"
      />,
    );
    expect(rotatedHtml).toContain("title=\"8-fach OR\"");
    expect(rotatedHtml).toContain("<title>8-fach OR</title>");
    expect(rotatedHtml).toContain("rotate(90)");
  });
});
