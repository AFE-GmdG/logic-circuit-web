import React from "react";

import styled from "@emotion/styled";

import { getComponentLayout } from "../../utils/circuitLayout";
import { GRID_SIZE } from "../../utils/coordinateSystem";

import { getHelpUiStrings } from "../helpLocales";
import type { HelpLanguage } from "../types";
import { type CircuitSymbolSpec, resolveCircuitSymbolSpec } from "./circuitSymbolParser";
import type { MarkdownPluginProps } from "./pluginRegistry";

import SymbolRenderer from "../../components/symbols/symbolRenderer";

export type CircuitSymbolPluginProps = Omit<React.ComponentPropsWithoutRef<"div">, "children"> & MarkdownPluginProps;

export type InlineCircuitSymbolProps = Omit<React.ComponentPropsWithoutRef<"span">, "children"> & {
  params: Record<string, string>;
  helpLanguage: HelpLanguage;
};

function getRotationTransform(
  rotationDeg: CircuitSymbolSpec["rotationDeg"],
  pixelWidth: number,
  pixelHeight: number,
): string | undefined {
  switch (rotationDeg) {
    case 90:
      return `translate(${pixelHeight}, 0) rotate(90)`;
    case 180:
      return `translate(${pixelWidth}, ${pixelHeight}) rotate(180)`;
    case 270:
      return `translate(0, ${pixelWidth}) rotate(270)`;
    case 0:
    default:
      return undefined;
  }
}

function renderSymbolSvg(spec: CircuitSymbolSpec, inline: boolean, symbolId: string): React.ReactNode {
  const layout = getComponentLayout(spec.type, {
    inputCount: spec.inputCount,
    rows: spec.rows,
    columns: spec.columns,
    bitWidth: spec.bitWidth,
    addressBitWidth: spec.addressBitWidth,
    dataBitWidth: spec.dataBitWidth,
  });

  const pixelWidth = layout.gridWidth * GRID_SIZE;
  const pixelHeight = layout.gridHeight * GRID_SIZE;
  const isQuarterTurn = spec.rotationDeg === 90 || spec.rotationDeg === 270;
  const vbWidth = isQuarterTurn ? pixelHeight : pixelWidth;
  const vbHeight = isQuarterTurn ? pixelWidth : pixelHeight;
  const padding = 6;
  const viewBox = `${-padding} ${-padding} ${vbWidth + padding * 2} ${vbHeight + padding * 2}`;

  const inlineHeight = spec.height || `${(1.65 * spec.scale).toFixed(2)}em`;
  const blockWidth = Math.round((vbWidth + padding * 2) * spec.scale);
  const blockHeight = Math.round((vbHeight + padding * 2) * spec.scale);
  const transform = getRotationTransform(spec.rotationDeg, pixelWidth, pixelHeight);

  const symbolElement = (
    <SymbolRenderer
      type={spec.type}
      symbolId={symbolId}
      inputCount={spec.inputCount}
      showPins={spec.showPins}
      bitWidth={spec.bitWidth}
      pinCount={spec.pinCount}
      color={spec.color}
      ledState={spec.ledState}
      isOn={spec.isOn}
      isToggle={spec.isToggle}
      notation={spec.notation}
      value={spec.value}
      name={spec.name}
      rows={spec.rows}
      columns={spec.columns}
      addressBitWidth={spec.addressBitWidth}
      dataBitWidth={spec.dataBitWidth}
    />
  );

  return (
    <svg
      className="circuit-symbol-svg"
      viewBox={viewBox}
      preserveAspectRatio="xMidYMid meet"
      width={inline ? undefined : blockWidth}
      height={inline ? undefined : blockHeight}
      style={inline ? { height: inlineHeight, width: "auto" } : undefined}
      role="img"
      aria-label={spec.caption || spec.name || spec.type}
    >
      {spec.caption && <title>{spec.caption}</title>}
      {transform ? <g transform={transform}>{symbolElement}</g> : symbolElement}
    </svg>
  );
}

export const InlineCircuitSymbol = styled(({
  params,
  helpLanguage,
  ...other
}: InlineCircuitSymbolProps) => {
  const reactId = React.useId();
  const symbolId = `help_sym_${reactId.replace(/[^a-zA-Z0-9_-]/g, "_")}`;

  const parsed = React.useMemo(
    () => resolveCircuitSymbolSpec(params),
    [params],
  );

  if (!parsed.ok) {
    return (
      <span
        data-component="InlineCircuitSymbol"
        className="inline-symbol-error"
        title={parsed.error}
        {...other}
      >
        [{helpLanguage === "de" ? "Symbolfehler" : "Symbol error"}: {parsed.error}]
      </span>
    );
  }

  return (
    <span
      data-component="InlineCircuitSymbol"
      title={parsed.spec.caption || parsed.spec.name || undefined}
      {...other}
    >
      {renderSymbolSvg(parsed.spec, true, symbolId)}
    </span>
  );
})({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  verticalAlign: "middle",
  padding: "0.08rem 0.25rem",
  margin: "0 0.1rem",
  borderRadius: "0.25rem",
  backgroundColor: "var(--color-bg-surface)",
  border: "1px solid var(--color-border-subtle)",

  "&.inline-symbol-error": {
    color: "var(--color-error-text)",
    borderColor: "var(--color-error-border)",
    backgroundColor: "var(--color-error-bg)",
    fontSize: "0.8em",
    fontFamily: "var(--font-family-mono)",
  },

  "& > .circuit-symbol-svg": {
    display: "block",
  },
});

const CircuitSymbolPlugin = styled(({
  language: _language,
  rawContent: _rawContent,
  params,
  helpLanguage,
  currentDocPath: _currentDocPath,
  ...other
}: CircuitSymbolPluginProps) => {
  const reactId = React.useId();
  const symbolId = `help_sym_${reactId.replace(/[^a-zA-Z0-9_-]/g, "_")}`;

  const ui = React.useMemo(
    () => getHelpUiStrings(helpLanguage),
    [helpLanguage],
  );

  const parsed = React.useMemo(
    () => resolveCircuitSymbolSpec(params),
    [params],
  );

  if (!parsed.ok) {
    return (
      <div data-component="CircuitSymbolPlugin" className="symbol-error" role="alert" {...other}>
        <div className="symbol-error-title">{ui.symbolError}</div>
        <div className="symbol-error-detail">{parsed.error}</div>
      </div>
    );
  }

  return (
    <div data-component="CircuitSymbolPlugin" {...other}>
      <div className="symbol-stage">
        {renderSymbolSvg(parsed.spec, false, symbolId)}
      </div>
      {parsed.spec.caption && (
        <div className="symbol-caption">{parsed.spec.caption}</div>
      )}
    </div>
  );
})({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: "0.65rem",
  width: "100%",
  margin: "1.25rem 0",
  padding: "1.25rem",
  borderRadius: "0.5rem",
  backgroundColor: "var(--color-bg-surface)",
  border: "1px solid var(--color-border-subtle)",

  "& > .symbol-stage": {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    maxWidth: "100%",
    overflowX: "auto",
  },

  "& > .symbol-caption": {
    fontSize: "0.875rem",
    color: "var(--color-text-secondary)",
    textAlign: "center",
  },

  "&.symbol-error": {
    alignItems: "flex-start",
    borderColor: "var(--color-error-border)",
    backgroundColor: "var(--color-error-bg)",
  },

  "& > .symbol-error-title": {
    color: "var(--color-error-text)",
    fontWeight: 600,
    fontSize: "0.95rem",
  },

  "& > .symbol-error-detail": {
    color: "var(--color-error-text-soft)",
    fontSize: "0.85rem",
  },
});

export default CircuitSymbolPlugin;
