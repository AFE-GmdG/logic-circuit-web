import type ViewportTransform from "../types/canvas/viewportTransform";
import type CircuitProject from "../types/circuit/circuitProject";
import type DisplayColor from "../types/circuit/displayColor";
import type LogicalCircuit from "../types/circuit/logicalCircuit";
import type PaletteGateType from "../types/circuit/paletteGateType";

import { getSymbolGridBoundingBox, getTextNoteGridBoundingBox } from "../utils/circuitLayout";
import { getPaletteGateItems } from "../utils/componentCatalog";
import { clampZoom, GRID_SIZE } from "../utils/coordinateSystem";
import { parseProjectFileText } from "../utils/storage/projectFileUtils";

import { isHtmlFallbackResponse } from "./helpLoader";

export const SANDBOX_PALETTE_SIDEBAR_THRESHOLD = 10;

export type SandboxGridBounds = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type SandboxPaletteEntry = {
  id: string;
  type: PaletteGateType;
  isToggle?: boolean;
  color?: DisplayColor;
};

export type CircuitSandboxConfig = {
  src: string;
  height: string;
  circuit?: string;
  cleanup: boolean;
  wireStates: boolean;
  autoStart: boolean;
  palette: readonly SandboxPaletteEntry[];
  zoom?: number;
  bounds?: SandboxGridBounds;
  readOnly: boolean;
  caption?: string;
};

export type CircuitSandboxConfigResult =
  | { ok: true; config: CircuitSandboxConfig }
  | { ok: false; error: string };

const SANDBOX_PALETTE_ALIASES: Record<string, PaletteGateType> = {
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
  constant: "constant",
  probe: "probe",
  pinin: "pinIn",
  pinout: "pinOut",
  sevensegment: "sevenSegment",
  "7segment": "sevenSegment",
  ledmatrix: "ledMatrix",
  sensor: "sensor",
  sound: "sound",
  synthesizer: "synthesizer",
  splitter: "splitter",
  rom: "rom",
  ram: "ram",
  graphicsarray: "graphicsArray",
};

const LED_COLOR_TOKENS: Record<string, DisplayColor> = {
  led: "red",
  "led-red": "red",
  "led-yellow": "yellow",
  "led-green": "green",
  "led-blue": "blue",
};

function resolveSandboxPaletteToken(rawToken: string): SandboxPaletteEntry | null {
  const token = rawToken.trim().toLowerCase();
  if (!token) {
    return null;
  }

  if (token === "button") {
    return { id: "button", type: "button", isToggle: false };
  }
  if (token === "switch") {
    return { id: "switch", type: "button", isToggle: true };
  }

  const ledColor = LED_COLOR_TOKENS[token];
  if (ledColor) {
    return {
      id: token === "led" ? "led" : token,
      type: "led",
      color: ledColor,
    };
  }

  const resolved = SANDBOX_PALETTE_ALIASES[token];
  if (!resolved) {
    return null;
  }
  return { id: resolved, type: resolved };
}

export function sanitizeSandboxCircuitSrc(rawSrc: string): string {
  const trimmed = rawSrc.trim().replace(/\\/g, "/");
  if (!trimmed) {
    return "";
  }

  return trimmed
    .split("/")
    .map((segment) => segment.trim())
    .filter((segment) => segment.length > 0 && segment !== "." && segment !== "..")
    .join("/");
}

function parseBooleanFlag(raw: string | undefined, fallback: boolean): boolean {
  if (raw === undefined) {
    return fallback;
  }
  const normalized = raw.trim().toLowerCase();
  if (normalized === "true" || normalized === "1" || normalized === "yes") {
    return true;
  }
  if (normalized === "false" || normalized === "0" || normalized === "no") {
    return false;
  }
  return fallback;
}

function parseSandboxHeight(rawHeight: string | undefined): string {
  if (!rawHeight) {
    return "26rem";
  }
  const trimmed = rawHeight.trim();
  if (!trimmed) {
    return "26rem";
  }
  if (/^\d+(?:\.\d+)?$/.test(trimmed)) {
    return `${trimmed}px`;
  }
  return trimmed;
}

function getAllCatalogPaletteItems(): SandboxPaletteEntry[] {
  const result: SandboxPaletteEntry[] = [];
  const seen = new Set<string>();
  const pushEntry = (entry: SandboxPaletteEntry) => {
    if (!seen.has(entry.id)) {
      seen.add(entry.id);
      result.push(entry);
    }
  };

  for (const category of ["io", "displays", "gates"] as const) {
    for (const item of getPaletteGateItems(category)) {
      if (item.type === "button") {
        pushEntry({ id: "button", type: "button", isToggle: false });
        pushEntry({ id: "switch", type: "button", isToggle: true });
      } else if (item.type === "led") {
        pushEntry({ id: "led", type: "led", color: "red" });
      } else {
        pushEntry({ id: item.type, type: item.type });
      }
    }
  }
  return result;
}

function parseSandboxPalette(rawPalette: string | undefined): readonly SandboxPaletteEntry[] {
  if (rawPalette === undefined) {
    return [];
  }

  const trimmed = rawPalette.trim().toLowerCase();
  if (!trimmed || trimmed === "none" || trimmed === "false") {
    return [];
  }

  if (trimmed === "all" || trimmed === "*") {
    return getAllCatalogPaletteItems();
  }

  const result: SandboxPaletteEntry[] = [];
  const seen = new Set<string>();
  for (const token of rawPalette.split(/[\s,;]+/)) {
    const entry = resolveSandboxPaletteToken(token);
    if (entry && !seen.has(entry.id)) {
      seen.add(entry.id);
      result.push(entry);
    }
  }
  return result;
}

function parseSandboxBounds(rawBounds: string | undefined): SandboxGridBounds | undefined {
  if (!rawBounds) {
    return undefined;
  }

  const parts = rawBounds
    .trim()
    .split(/[\s,;]+/)
    .filter((part) => part.length > 0)
    .map((part) => Number.parseFloat(part));

  if (parts.length !== 4 || parts.some((value) => !Number.isFinite(value))) {
    return undefined;
  }

  const [x, y, width, height] = parts;
  if (width <= 0 || height <= 0) {
    return undefined;
  }

  return { x, y, width, height };
}

export function parseCircuitSandboxConfig(params: Record<string, string>): CircuitSandboxConfigResult {
  const src = sanitizeSandboxCircuitSrc(params.src ?? "");
  if (!src) {
    return { ok: false, error: "Missing required parameter: src" };
  }

  const parsedZoom = params.zoom ? Number.parseFloat(params.zoom) : undefined;
  const zoom = parsedZoom !== undefined && Number.isFinite(parsedZoom) && parsedZoom > 0
    ? Math.max(0.25, Math.min(4, parsedZoom))
    : undefined;

  const circuit = params.circuit?.trim() || undefined;
  const caption = params.caption?.trim() || undefined;

  return {
    ok: true,
    config: {
      src,
      height: parseSandboxHeight(params.height),
      circuit,
      cleanup: parseBooleanFlag(params.cleanup, false),
      wireStates: parseBooleanFlag(params.wireStates, true),
      autoStart: parseBooleanFlag(params.autoStart, false),
      palette: parseSandboxPalette(params.palette),
      zoom,
      bounds: parseSandboxBounds(params.bounds),
      readOnly: parseBooleanFlag(params.readOnly, false),
      caption,
    },
  };
}

export function computeCircuitGridBounds(
  circuit: LogicalCircuit,
  marginGrid = 2,
): SandboxGridBounds | null {
  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  for (const symbol of circuit.circuitSymbols) {
    const box = getSymbolGridBoundingBox(symbol);
    minX = Math.min(minX, box.minX);
    minY = Math.min(minY, box.minY);
    maxX = Math.max(maxX, box.maxX);
    maxY = Math.max(maxY, box.maxY);
  }

  for (const note of circuit.textNotes) {
    const box = getTextNoteGridBoundingBox(note);
    minX = Math.min(minX, box.minX);
    minY = Math.min(minY, box.minY);
    maxX = Math.max(maxX, box.maxX);
    maxY = Math.max(maxY, box.maxY);
  }

  for (const wire of circuit.wires) {
    minX = Math.min(minX, wire.x1, wire.x2);
    minY = Math.min(minY, wire.y1, wire.y2);
    maxX = Math.max(maxX, wire.x1, wire.x2);
    maxY = Math.max(maxY, wire.y1, wire.y2);
  }

  if (!Number.isFinite(minX) || !Number.isFinite(minY) || !Number.isFinite(maxX) || !Number.isFinite(maxY)) {
    return null;
  }

  const margin = Math.max(0, marginGrid);
  return {
    x: minX - margin,
    y: minY - margin,
    width: Math.max(1, maxX - minX) + margin * 2,
    height: Math.max(1, maxY - minY) + margin * 2,
  };
}

export function computeSandboxViewport(
  bounds: SandboxGridBounds,
  stageWidth: number,
  stageHeight: number,
  explicitZoom?: number,
): ViewportTransform {
  const safeWidth = Math.max(1, stageWidth);
  const safeHeight = Math.max(1, stageHeight);
  const boxPxW = Math.max(GRID_SIZE, bounds.width * GRID_SIZE);
  const boxPxH = Math.max(GRID_SIZE, bounds.height * GRID_SIZE);
  const fitZoom = Math.min(safeWidth / boxPxW, safeHeight / boxPxH);
  const targetZoom = explicitZoom !== undefined
    ? clampZoom(explicitZoom)
    : clampZoom(Math.min(fitZoom, 1.5));

  const centerCanvasX = (bounds.x + bounds.width / 2) * GRID_SIZE;
  const centerCanvasY = (bounds.y + bounds.height / 2) * GRID_SIZE;

  return {
    panX: Math.round(safeWidth / 2 - centerCanvasX * targetZoom),
    panY: Math.round(safeHeight / 2 - centerCanvasY * targetZoom),
    zoom: targetZoom,
  };
}

export function resolveInitialCircuitId(
  project: CircuitProject,
  targetCircuit?: string,
): string | undefined {
  const circuits = project.logicalCircuits;
  if (!circuits || circuits.length === 0) {
    return undefined;
  }

  if (targetCircuit) {
    const trimmed = targetCircuit.trim();
    const byId = circuits.find((c) => c.logicalCircuitId === trimmed);
    if (byId) {
      return byId.logicalCircuitId;
    }

    const byExactName = circuits.find((c) => c.name === trimmed);
    if (byExactName) {
      return byExactName.logicalCircuitId;
    }

    const lower = trimmed.toLowerCase();
    const byLowerName = circuits.find((c) => c.name.trim().toLowerCase() === lower);
    if (byLowerName) {
      return byLowerName.logicalCircuitId;
    }
  }

  const startupId = project.project?.startupCircuitId;
  if (startupId && circuits.some((c) => c.logicalCircuitId === startupId)) {
    return startupId;
  }

  return circuits[0]?.logicalCircuitId;
}

export async function loadHelpCircuitProject(
  src: string,
  baseUrl = "./help",
): Promise<CircuitProject> {
  const cleanSrc = sanitizeSandboxCircuitSrc(src);
  if (!cleanSrc) {
    throw new Error("Invalid sandbox circuit path");
  }

  const normalizedBase = baseUrl.replace(/\/+$/, "");
  const url = `${normalizedBase}/${cleanSrc}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load circuit file (${response.status}): ${cleanSrc}`);
  }

  const text = await response.text();
  if (isHtmlFallbackResponse(response, text)) {
    throw new Error(`Circuit file not found: ${cleanSrc}`);
  }

  const { project } = parseProjectFileText(text);
  return project;
}
