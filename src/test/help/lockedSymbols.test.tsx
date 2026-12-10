import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { describe, expect, it, vi } from "vitest";

import CircuitContext from "../../contexts/circuitContext";
import CircuitContextProvider from "../../contexts/circuitContext/provider";
import SimulationContextProvider from "../../contexts/simulationContext/provider";

import type CircuitProject from "../../types/circuit/circuitProject";
import type CircuitSymbol from "../../types/circuit/circuitSymbol";

import {
  createCircuitButton,
  createCircuitSymbol,
  createEmptyCircuitProject,
  createGate,
} from "../../utils/circuitLayout";

import { buildCanvasContextMenuItems } from "../../components/circuitCanvas/canvasContextMenu";
import CircuitSymbolView from "../../components/circuitCanvas/circuitSymbolView";

const TestConsumer: React.FC<{
  onContext: (context: React.ContextType<typeof CircuitContext>) => void;
}> = ({ onContext }) => {
  const context = React.useContext(CircuitContext);
  onContext(context);
  return null;
};

function createQuestTestProject(): {
  project: CircuitProject;
  lockedButton: CircuitSymbol;
  lockedLed: CircuitSymbol;
  freeGate: CircuitSymbol;
} {
  const project = createEmptyCircuitProject("Quest Lock Test", "Main");
  const main = project.logicalCircuits[0]!;

  const btn = createCircuitButton("btn-in", "A", true);
  btn.note = "@quest:in:A";
  const lockedButton = createCircuitSymbol(btn, main.logicalCircuitId, 2, 2, "up", "sym-locked-btn");

  const led = createGate("led", 1, false);
  led.gateId = "led-out";
  led.circuitId = "led-out";
  led.note = "@quest:out:Y";
  const lockedLed = createCircuitSymbol(led, main.logicalCircuitId, 14, 2, "up", "sym-locked-led");

  const gate = createGate("and", 2, false);
  const freeGate = createCircuitSymbol(gate, main.logicalCircuitId, 8, 2, "up", "sym-free-and");

  main.circuitSymbols = [lockedButton, lockedLed, freeGate];
  project.circuitSymbols = [lockedButton, lockedLed, freeGate];

  return { project, lockedButton, lockedLed, freeGate };
}

describe("Quest Locked Symbols (T-129)", () => {
  it("schützt @quest:-markierte Bauteile im Quest-Modus vor Verschieben, Löschen, Drehen, Größe und Eigenschaften", () => {
    const { project, lockedButton, lockedLed, freeGate } = createQuestTestProject();
    let ctx!: React.ContextType<typeof CircuitContext>;

    renderToStaticMarkup(
      <CircuitContextProvider initialProject={project} isSandbox={true} isQuestMode={true}>
        <TestConsumer onContext={(c) => { ctx = c; }} />
      </CircuitContextProvider>,
    );

    expect(ctx.isQuestMode).toBe(true);
    expect(ctx.isSymbolQuestLocked?.(lockedButton.circuitSymbolId)).toBe(true);
    expect(ctx.isSymbolQuestLocked?.(freeGate.circuitSymbolId)).toBe(false);

    // Verschieben ignoriert gesperrte Symbole, bewegt aber freie Symbole und Leitungen
    React.act(() => {
      ctx.addWire({ x: 4, y: 3 }, { x: 8, y: 3 });
      ctx.moveSymbol(lockedButton.circuitSymbolId, { x: 20, y: 20 });
      ctx.moveEntities({
        dx: 2,
        dy: 2,
        symbolIds: [lockedButton.circuitSymbolId, freeGate.circuitSymbolId],
        textNoteIds: [],
        wireIds: [ctx.currentCircuit.wires[0]!.wireId],
      });
    });

    const movedBtn = ctx.currentCircuit.circuitSymbols.find((s) => s.circuitSymbolId === lockedButton.circuitSymbolId)!;
    const movedFree = ctx.currentCircuit.circuitSymbols.find((s) => s.circuitSymbolId === freeGate.circuitSymbolId)!;
    expect(movedBtn.x).toBe(2);
    expect(movedBtn.y).toBe(2);
    expect(movedFree.x).toBe(10);
    expect(movedFree.y).toBe(4);
    expect(ctx.currentCircuit.wires[0]!.x1).toBe(6);

    // Drehen, Umbenennen/Eigenschaften und Resize sind für gesperrte Symbole blockiert
    React.act(() => {
      ctx.rotateSymbols([lockedButton.circuitSymbolId, freeGate.circuitSymbolId], "clockwise");
    });

    const rotatedBtn = ctx.currentCircuit.circuitSymbols.find((s) => s.circuitSymbolId === lockedButton.circuitSymbolId)!;
    const rotatedFree = ctx.currentCircuit.circuitSymbols.find((s) => s.circuitSymbolId === freeGate.circuitSymbolId)!;
    expect(rotatedBtn.rotation).toBe("up");
    expect(rotatedFree.rotation).toBe("right");

    const updatedLocked = ctx.updateCircuitSymbolProperties(lockedButton.circuitSymbolId, { name: "X", note: "" });
    expect(updatedLocked).toBeNull();

    const resizedLocked = ctx.resizeCircuitSymbol(lockedButton.circuitSymbolId, { x: 2, y: 2, width: 4, height: 4 });
    expect(resizedLocked).toBeNull();

    // Löschen entfernt nur freie Symbole und Leitungen, behält aber gesperrte Quest-Bauteile
    React.act(() => {
      ctx.removeEntities(
        [lockedButton.circuitSymbolId, lockedLed.circuitSymbolId, freeGate.circuitSymbolId],
        [],
        [ctx.currentCircuit.wires[0]!.wireId],
      );
    });

    expect(ctx.currentCircuit.circuitSymbols.map((s) => s.circuitSymbolId)).toEqual([
      lockedButton.circuitSymbolId,
      lockedLed.circuitSymbolId,
    ]);
    expect(ctx.currentCircuit.wires).toHaveLength(0);
  });

  it("lässt @quest:-markierte Bauteile im normalen Entwurfsmodus (isQuestMode=false) frei editierbar", () => {
    const { project, lockedButton } = createQuestTestProject();
    let ctx!: React.ContextType<typeof CircuitContext>;

    renderToStaticMarkup(
      <CircuitContextProvider initialProject={project} isQuestMode={false}>
        <TestConsumer onContext={(c) => { ctx = c; }} />
      </CircuitContextProvider>,
    );

    expect(ctx.isSymbolQuestLocked?.(lockedButton.circuitSymbolId)).toBe(false);

    React.act(() => {
      ctx.moveSymbol(lockedButton.circuitSymbolId, { x: 6, y: 8 });
      ctx.removeSymbol(lockedButton.circuitSymbolId);
    });

    expect(ctx.currentCircuit.circuitSymbols.some((s) => s.circuitSymbolId === lockedButton.circuitSymbolId)).toBe(false);
  });

  it("blendet Bearbeitungs- und Löschaktionen im Kontextmenü für gesperrte Quest-Bauteile aus", () => {
    const { lockedButton } = createQuestTestProject();
    const items = buildCanvasContextMenuItems({
      target: {
        kind: "symbol",
        symbol: lockedButton,
        gridPoint: { x: 2, y: 2 },
        screenX: 100,
        screenY: 100,
      },
      selectedCount: 1,
      canPaste: false,
      hasCircuitElements: true,
      canRotateSelection: true,
      isQuestLockedTarget: true,
      onCut: vi.fn(),
      onCopy: vi.fn(),
      onPasteAt: vi.fn(),
      onDeleteSelected: vi.fn(),
      onSelectAll: vi.fn(),
      onRotateRight: vi.fn(),
      onRotateLeft: vi.fn(),
      onOpenSubCircuit: vi.fn(),
      onEditSymbol: vi.fn(),
      onEditTextNote: vi.fn(),
      onEditCurrentCircuit: vi.fn(),
      onSelectConductor: vi.fn(),
      onSplitWire: vi.fn(),
    });

    const ids = items.map((item) => item.id);
    expect(ids).toContain("ctx-quest-locked-info");
    expect(ids).not.toContain("ctx-copy");
    expect(ids).not.toContain("ctx-cut");
    expect(ids).not.toContain("ctx-delete");
    expect(ids).not.toContain("ctx-rotate-right");
    expect(ids).not.toContain("ctx-properties");
  });

  it("verhindert das Einfügen @quest:-markierter Symbole im Quest-Modus", () => {
    const { project, lockedButton, freeGate } = createQuestTestProject();
    let ctx!: React.ContextType<typeof CircuitContext>;

    renderToStaticMarkup(
      <CircuitContextProvider initialProject={project} isSandbox={true} isQuestMode={true}>
        <TestConsumer onContext={(c) => { ctx = c; }} />
      </CircuitContextProvider>,
    );

    const pastedLocked = {
      ...lockedButton,
      circuitSymbolId: "sym-pasted-locked",
    };
    const pastedFree = {
      ...freeGate,
      circuitSymbolId: "sym-pasted-free",
    };

    React.act(() => {
      ctx.commitPastePayload({
        targetCircuitId: ctx.currentCircuit.logicalCircuitId,
        symbols: [
          { symbol: pastedLocked, circuit: pastedLocked.circuit },
          { symbol: pastedFree, circuit: pastedFree.circuit },
        ],
        textNotes: [],
        wires: [],
        importedSubCircuits: [],
        importedGates: [],
        importedPins: [],
        importedButtons: [],
        importedConstants: [],
        importedProbes: [],
        importedLedMatrices: [],
        importedSplitters: [],
        importedMemories: [],
        importedSensors: [],
        importedSounds: [],
        importedSynthesizers: [],
        importedGraphicsArrays: [],
      });
    });

    const ids = ctx.currentCircuit.circuitSymbols.map((s) => s.circuitSymbolId);
    expect(ids).not.toContain("sym-pasted-locked");
    expect(ids).toContain("sym-pasted-free");
  });

  it("rendert den farbigen Quest-Fixierungs-Rahmen in CircuitSymbolView je Rolle", () => {
    const { project, lockedButton, lockedLed } = createQuestTestProject();

    const html = renderToStaticMarkup(
      <CircuitContextProvider initialProject={project} isSandbox={true} isQuestMode={true}>
        <SimulationContextProvider>
          <svg>
            <CircuitSymbolView symbol={lockedButton} questMarker={{ role: "in", name: "A" }} />
            <CircuitSymbolView symbol={lockedLed} questMarker={{ role: "out", name: "Y" }} />
            <CircuitSymbolView symbol={lockedLed} questMarker={{ role: "lock" }} />
          </svg>
        </SimulationContextProvider>
      </CircuitContextProvider>,
    );

    expect(html).toContain("data-quest-role=\"in\"");
    expect(html).toContain("data-quest-role=\"out\"");
    expect(html).toContain("data-quest-role=\"lock\"");
    expect(html).toContain("var(--color-quest-in)");
    expect(html).toContain("var(--color-quest-out)");
    expect(html).toContain("var(--color-quest-lock)");
  });
});
