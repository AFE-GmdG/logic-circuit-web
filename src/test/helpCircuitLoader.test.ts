import { afterEach, describe, expect, it, vi } from "vitest";

import {
  createCircuitSymbol,
  createEmptyCircuitProject,
  createGate,
  createTextNote,
  getTextNoteGridBoundingBox,
} from "../utils/circuitLayout";
import { GRID_SIZE } from "../utils/coordinateSystem";
import { serializeNativeProject } from "../utils/storage/nativeProjectWriter";

import {
  computeCircuitGridBounds,
  computeSandboxViewport,
  loadHelpCircuitProject,
  parseCircuitSandboxConfig,
  resolveInitialCircuitId,
  SANDBOX_PALETTE_SIDEBAR_THRESHOLD,
  sanitizeSandboxCircuitSrc,
} from "../help/helpCircuitLoader";
import CircuitSandboxPlugin from "../help/plugins/circuitSandboxPlugin";
import { getMarkdownPlugin } from "../help/plugins/pluginRegistry";

describe("helpCircuitLoader & circuitSandboxPlugin", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("registers circuit-sandbox in pluginRegistry", () => {
    expect(getMarkdownPlugin("circuit-sandbox")).toBe(CircuitSandboxPlugin);
  });

  it("sanitizes src paths and parses circuit-sandbox markdown parameters", () => {
    expect(sanitizeSandboxCircuitSrc("/circuits/..\\half-adder.lcweb")).toBe("circuits/half-adder.lcweb");

    const missing = parseCircuitSandboxConfig({});
    expect(missing.ok).toBe(false);

    const defaults = parseCircuitSandboxConfig({ src: "circuits/and-demo.lcweb" });
    expect(defaults.ok).toBe(true);
    if (defaults.ok) {
      expect(defaults.config).toEqual({
        src: "circuits/and-demo.lcweb",
        height: "26rem",
        circuit: undefined,
        cleanup: false,
        wireStates: true,
        autoStart: false,
        palette: [],
        zoom: undefined,
        readOnly: false,
        caption: undefined,
      });
    }

    const allPalette = parseCircuitSandboxConfig({ src: "circuits/demo.lcweb", palette: "all" });
    expect(allPalette.ok).toBe(true);
    if (allPalette.ok) {
      expect(allPalette.config.palette.length).toBeGreaterThan(SANDBOX_PALETTE_SIDEBAR_THRESHOLD);
      expect(allPalette.config.palette.some((e) => e.id === "and")).toBe(true);
      expect(allPalette.config.palette.some((e) => e.id === "button" && e.isToggle === false)).toBe(true);
      expect(allPalette.config.palette.some((e) => e.id === "switch" && e.isToggle === true)).toBe(true);
      expect(allPalette.config.palette.some((e) => e.id === "led" && e.color === "red")).toBe(true);
      expect(allPalette.config.palette.some((e) => e.id === "pin")).toBe(false);
    }

    const custom = parseCircuitSandboxConfig({
      src: "circuits/adder.lcweb",
      height: "420",
      circuit: "FullAdder",
      cleanup: "true",
      wireStates: "false",
      autoStart: "true",
      palette: "button, switch, led, led-green, pin, pinIn, and, xor",
      zoom: "1.25",
      bounds: "2, 4, 20, 12",
      readOnly: "true",
      caption: "Volladdierer",
    });
    expect(custom.ok).toBe(true);
    if (custom.ok) {
      expect(custom.config).toEqual({
        src: "circuits/adder.lcweb",
        height: "420px",
        circuit: "FullAdder",
        cleanup: true,
        wireStates: false,
        autoStart: true,
        palette: [
          { id: "button", type: "button", isToggle: false },
          { id: "switch", type: "button", isToggle: true },
          { id: "led", type: "led", color: "red" },
          { id: "led-green", type: "led", color: "green" },
          { id: "pinIn", type: "pinIn" },
          { id: "and", type: "and" },
          { id: "xor", type: "xor" },
        ],
        zoom: 1.25,
        bounds: { x: 2, y: 4, width: 20, height: 12 },
        readOnly: true,
        caption: "Volladdierer",
      });
    }

    const invalidBounds = parseCircuitSandboxConfig({
      src: "circuits/demo.lcweb",
      bounds: "1, 2, 0, 10",
    });
    expect(invalidBounds.ok).toBe(true);
    if (invalidBounds.ok) {
      expect(invalidBounds.config.bounds).toBeUndefined();
    }

    const noPalette = parseCircuitSandboxConfig({ src: "circuits/demo.lcweb", palette: "none" });
    expect(noPalette.ok).toBe(true);
    if (noPalette.ok) {
      expect(noPalette.config.palette).toEqual([]);
    }
  });

  it("loads valid .lcweb project files and rejects HTML fallbacks or HTTP errors", async () => {
    const sampleProject = createEmptyCircuitProject();
    const jsonText = serializeNativeProject(sampleProject);

    const fetchMock = vi.fn().mockResolvedValueOnce(
      new Response(jsonText, {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const loaded = await loadHelpCircuitProject("circuits/and-demo.lcweb", "./help");
    expect(fetchMock).toHaveBeenCalledWith("./help/circuits/and-demo.lcweb");
    expect(loaded.logicalCircuits).toHaveLength(1);

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValueOnce(
        new Response("<!doctype html><html></html>", {
          status: 200,
          headers: { "content-type": "text/html" },
        }),
      ),
    );
    await expect(loadHelpCircuitProject("circuits/missing.lcweb")).rejects.toThrow(/not found/i);

    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(new Response("Not Found", { status: 404 })));
    await expect(loadHelpCircuitProject("circuits/missing.lcweb")).rejects.toThrow(/404/);
  });

  it("resolves target subcircuit by ID, exact name, case-insensitive name, or startup fallback", () => {
    const project = createEmptyCircuitProject();
    const c1 = project.logicalCircuits[0];
    c1.name = "Main";
    const c2 = {
      ...c1,
      logicalCircuitId: "sub-2",
      name: "FullAdder",
    };
    project.logicalCircuits.push(c2);
    project.project.startupCircuitId = c1.logicalCircuitId;

    expect(resolveInitialCircuitId(project, "sub-2")).toBe("sub-2");
    expect(resolveInitialCircuitId(project, "FullAdder")).toBe("sub-2");
    expect(resolveInitialCircuitId(project, "fulladder")).toBe("sub-2");
    expect(resolveInitialCircuitId(project, "unknown")).toBe(c1.logicalCircuitId);
    expect(resolveInitialCircuitId(project)).toBe(c1.logicalCircuitId);
  });

  it("computes bounding box with margin from symbols, wires, and text notes", () => {
    const project = createEmptyCircuitProject();
    const circuit = project.logicalCircuits[0];

    expect(computeCircuitGridBounds(circuit)).toBeNull();

    const gate = createGate("and", 2);
    const symbol = createCircuitSymbol(gate, circuit.logicalCircuitId, 10, 12);
    const note = createTextNote(circuit.logicalCircuitId, 20, 14, "Truth Table");
    const noteBox = getTextNoteGridBoundingBox(note);
    circuit.circuitSymbols.push(symbol);
    circuit.textNotes.push(note);
    circuit.wires.push({
      wireId: "w-1",
      logicalCircuitId: circuit.logicalCircuitId,
      x1: 8,
      y1: 13,
      x2: 10,
      y2: 13,
      point1: { x: 8, y: 13 },
      point2: { x: 10, y: 13 },
    });

    const bounds = computeCircuitGridBounds(circuit, 2);
    expect(bounds).toEqual({
      x: 6,
      y: 10,
      width: Math.max(1, noteBox.maxX - 8) + 4,
      height: Math.max(1, Math.max(12 + symbol.circuit.symbolHeight, noteBox.maxY) - 12) + 4,
    });
  });

  it("computes centered viewport with auto-zoom cap and explicit zoom override", () => {
    const smallBounds = { x: 10, y: 10, width: 10, height: 6 };
    const autoCapped = computeSandboxViewport(smallBounds, 800, 360);
    expect(autoCapped.zoom).toBe(1.5);
    expect(autoCapped.panX).toBe(Math.round(400 - 15 * GRID_SIZE * 1.5));
    expect(autoCapped.panY).toBe(Math.round(180 - 13 * GRID_SIZE * 1.5));

    const largeBounds = { x: 0, y: 0, width: 100, height: 40 };
    const zoomedOut = computeSandboxViewport(largeBounds, 900, 360);
    expect(zoomedOut.zoom).toBeCloseTo(0.5, 5);

    const explicit = computeSandboxViewport(smallBounds, 800, 360, 0.8);
    expect(explicit.zoom).toBe(0.8);
    expect(explicit.panX).toBe(Math.round(400 - 15 * GRID_SIZE * 0.8));
    expect(explicit.panY).toBe(Math.round(180 - 13 * GRID_SIZE * 0.8));
  });
});
