import type DisplayColor from "../../types/circuit/displayColor";
import type PaletteGateType from "../../types/circuit/paletteGateType";
import type State from "../../types/simulation/state";
import { STATE_OFF, STATE_ON0, STATE_ON1 } from "../../types/simulation/state";

import { MAX_BIT_WIDTH, MAX_GATE_INPUT_COUNT } from "../../utils/circuitLayout";

export type SymbolRotationDeg = 0 | 90 | 180 | 270;

export type CircuitSymbolSpec = {
  type: PaletteGateType;
  inputCount?: number;
  showPins: boolean;
  bitWidth?: number;
  pinCount?: number;
  color?: DisplayColor;
  ledState?: State;
  isOn?: boolean;
  isToggle?: boolean;
  notation?: string;
  value?: string;
  name?: string;
  rows?: number;
  columns?: number;
  addressBitWidth?: number;
  dataBitWidth?: number;
  rotationDeg: SymbolRotationDeg;
  scale: number;
  height?: string;
  caption?: string;
};

export type CircuitSymbolParseResult =
  | { ok: true; spec: CircuitSymbolSpec }
  | { ok: false; error: string };

const SYMBOL_TYPE_ALIASES: Record<string, PaletteGateType> = {
  not: "not",
  and: "and",
  or: "or",
  xor: "xor",
  nand: "nand",
  nor: "nor",
  xnor: "xnor",
  tristate1: "triState1",
  tristate2: "triState2",
  tristate: "triState1",
  clock: "clock",
  led: "led",
  button: "button",
  switch: "button",
  constant: "constant",
  probe: "probe",
  pin: "pin",
  pinin: "pinIn",
  pinout: "pinOut",
  sevensegment: "sevenSegment",
  "7segment": "sevenSegment",
  "7-segment": "sevenSegment",
  ledmatrix: "ledMatrix",
  "led-matrix": "ledMatrix",
  sensor: "sensor",
  sound: "sound",
  synthesizer: "synthesizer",
  synth: "synthesizer",
  splitter: "splitter",
  rom: "rom",
  ram: "ram",
  graphicsarray: "graphicsArray",
  "graphics-array": "graphicsArray",
};

const DISPLAY_COLORS = new Set<DisplayColor>(["red", "yellow", "green", "blue"]);

export function parseInlineCircuitSymbol(rawInlineCode: string): Record<string, string> | null {
  const trimmed = rawInlineCode.trim();
  const prefixMatch = trimmed.match(/^circuit-symbol\s*:\s*(.+)$/i);
  if (!prefixMatch) {
    return null;
  }

  const body = prefixMatch[1].trim();
  if (!body) {
    return {};
  }

  const tokens: string[] = [];
  // Tokens inklusive Key="Quoted Value" sauber zerlegen
  let current = "";
  let quote: "\"" | "'" | null = null;

  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (quote !== null) {
      if (ch === quote) {
        quote = null;
      } else {
        current += ch;
      }
    } else if (ch === "\"" || ch === "'") {
      quote = ch;
    } else if (/\s/.test(ch)) {
      if (current.length > 0) {
        tokens.push(current);
        current = "";
      }
    } else {
      current += ch;
    }
  }
  if (current.length > 0) {
    tokens.push(current);
  }

  const params: Record<string, string> = {};
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    const eqIndex = token.indexOf("=");
    if (eqIndex > 0) {
      const key = token.slice(0, eqIndex).trim();
      const value = token.slice(eqIndex + 1).trim();
      if (key) {
        params[key] = value;
      }
    } else if (i === 0 && !params.type) {
      params.type = token;
    }
  }

  return params;
}

export function parseSymbolState(rawState: string | undefined): State | undefined {
  if (!rawState) {
    return undefined;
  }

  const normalized = rawState.trim().toLowerCase();
  if (normalized === "off" || normalized === "z" || normalized === "tristate" || normalized === "highz") {
    return STATE_OFF;
  }
  if (normalized === "on0" || normalized === "0" || normalized === "low") {
    return STATE_ON0;
  }
  if (normalized === "on1" || normalized === "1" || normalized === "high" || normalized === "on") {
    return STATE_ON1;
  }
  return undefined;
}

export function parseSymbolRotation(rawRotation: string | undefined): SymbolRotationDeg {
  if (!rawRotation) {
    return 0;
  }

  const normalized = rawRotation.trim().toLowerCase();
  if (normalized === "90" || normalized === "down" || normalized === "cw") {
    return 90;
  }
  if (normalized === "180" || normalized === "left") {
    return 180;
  }
  if (normalized === "270" || normalized === "-90" || normalized === "up" || normalized === "ccw") {
    return 270;
  }
  return 0;
}

function parseOptionalInt(raw: string | undefined, min: number, max: number): number | undefined {
  if (!raw) {
    return undefined;
  }
  const parsed = Number.parseInt(raw.trim(), 10);
  if (!Number.isFinite(parsed)) {
    return undefined;
  }
  return Math.max(min, Math.min(max, parsed));
}

function parseOptionalBoolean(raw: string | undefined): boolean | undefined {
  if (!raw) {
    return undefined;
  }
  const normalized = raw.trim().toLowerCase();
  if (normalized === "true" || normalized === "1" || normalized === "yes") {
    return true;
  }
  if (normalized === "false" || normalized === "0" || normalized === "no") {
    return false;
  }
  return undefined;
}

export function resolveCircuitSymbolSpec(params: Record<string, string>): CircuitSymbolParseResult {
  const rawType = (params.type ?? params.gateType ?? "").trim().toLowerCase();
  if (!rawType) {
    return { ok: false, error: "Missing required parameter: type" };
  }

  const resolvedType = SYMBOL_TYPE_ALIASES[rawType];
  if (!resolvedType) {
    return { ok: false, error: `Unknown component type: "${params.type ?? params.gateType}"` };
  }

  const rawColor = params.color?.trim().toLowerCase();
  const color = rawColor && DISPLAY_COLORS.has(rawColor as DisplayColor)
    ? (rawColor as DisplayColor)
    : undefined;

  const parsedState = parseSymbolState(params.state);
  const explicitIsOn = parseOptionalBoolean(params.isOn);
  const isOn = explicitIsOn ?? (parsedState !== undefined ? parsedState === STATE_ON1 : undefined);

  const parsedScale = params.scale ? Number.parseFloat(params.scale) : 1;
  const scale = Number.isFinite(parsedScale) && parsedScale > 0
    ? Math.max(0.4, Math.min(4, parsedScale))
    : 1;

  const showPins = parseOptionalBoolean(params.showPins) ?? true;
  const bitWidth = parseOptionalInt(params.bitWidth, 1, MAX_BIT_WIDTH);
  const inputCount = parseOptionalInt(params.inputs ?? params.inputCount, 2, MAX_GATE_INPUT_COUNT);
  const pinCount = parseOptionalInt(params.pinCount, 2, MAX_BIT_WIDTH);
  const rows = parseOptionalInt(params.rows, 1, 32);
  const columns = parseOptionalInt(params.columns, 1, 32);
  const addressBitWidth = parseOptionalInt(params.addressBitWidth, 1, 16);
  const dataBitWidth = parseOptionalInt(params.dataBitWidth, 1, 32);
  const isToggle = parseOptionalBoolean(params.isToggle ?? params.toggle)
    ?? (rawType === "switch" ? true : undefined);
  const rotationDeg = parseSymbolRotation(params.rotation ?? params.rotate);

  return {
    ok: true,
    spec: {
      type: resolvedType,
      inputCount,
      showPins,
      bitWidth,
      pinCount,
      color,
      ledState: parsedState,
      isOn,
      isToggle,
      notation: params.notation,
      value: params.value,
      name: params.name,
      rows,
      columns,
      addressBitWidth,
      dataBitWidth,
      rotationDeg,
      scale,
      height: params.height,
      caption: params.caption,
    },
  };
}
