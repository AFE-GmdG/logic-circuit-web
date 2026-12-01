/// <reference types="node" />
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import type GridPoint from "../../types/canvas/gridPoint";
import type CircuitSymbol from "../../types/circuit/circuitSymbol";
import type LogicalCircuit from "../../types/circuit/logicalCircuit";
import type Wire from "../../types/circuit/wire";

import CircuitMap, {
  getButtonInstanceId,
  getLedMatrixInstanceId,
} from "../../simulation/compiler/circuitMap";
import CircuitRunner from "../../simulation/worker/circuitRunner";
import {
  createCircuitButton,
  createCircuitProbe,
  createCircuitSymbol,
  createDefaultLogicalCircuit,
  createEmptyCircuitProject,
  createGate,
  createPinCircuit,
  syncProjectLogicalCircuits,
} from "../../utils/circuitLayout";
import { parseProjectFileText } from "../../utils/storage/projectFileUtils";
import { parseLogicCircuitXml } from "../../utils/xml/logicCircuitXmlReader";

function makeWire(wireId: string, logicalCircuitId: string, point1: GridPoint, point2: GridPoint): Wire {
  return {
    wireId,
    logicalCircuitId,
    x1: point1.x,
    y1: point1.y,
    x2: point2.x,
    y2: point2.y,
    point1,
    point2,
  };
}

function loadProjectFile(relativePath: string): string {
  return readFileSync(new URL(relativePath, import.meta.url), "utf8");
}

function findSubCircuitByName(
  map: CircuitMap,
  name: string,
  occurrence = 0,
): { symbol: CircuitSymbol; childMap: CircuitMap } {
  const matches = map.circuit.circuitSymbols.filter(
    (s) => s.circuit.kind === "logicalCircuit" && s.circuit.name === name,
  );
  const symbol = matches[occurrence];
  if (!symbol) {
    throw new Error(`Subcircuit "${name}" [${occurrence}] not found in "${map.circuit.name}".`);
  }
  const childMap = map.child(symbol);
  if (!childMap) {
    throw new Error(`Child CircuitMap for "${name}" [${occurrence}] not found.`);
  }
  return { symbol, childMap };
}

function findButtonIdByNotation(map: CircuitMap, notation: string): string {
  const btn = map.circuit.circuitSymbols.find(
    (s) => s.circuit.kind === "circuitButton" && (s.circuit.notation === notation || s.circuit.name === notation),
  );
  if (!btn) {
    throw new Error(`Button "${notation}" not found in "${map.circuit.name}".`);
  }
  return getButtonInstanceId(map, btn);
}

describe("Bidirektionale Pins, Tri-State-Busgruppen & 8-Bit-PC Parität", () => {
  it("leitet Signale über einen als Output deklarierten Subschaltungs-Pin bidirektional nach innen", () => {
    const project = createEmptyCircuitProject("BidiPinTest", "Main");
    const main = project.logicalCircuits[0];

    const sub = createDefaultLogicalCircuit("sub-recv", "BusReceiver");
    const { pin: busPin, pinCircuit: busPinCircuit } = createPinCircuit(
      "pin-bus",
      sub.logicalCircuitId,
      "output",
      "Bus",
      1,
      "right",
    );
    const symPin = createCircuitSymbol(busPinCircuit, sub.logicalCircuitId, 10, 4, "up", "sym-sub-pin");
    const probe = createCircuitProbe("probe-inside", "Inside", "left");
    const symProbe = createCircuitSymbol(probe, sub.logicalCircuitId, 14, 4, "up", "sym-sub-probe");

    sub.logicalPins.push(busPin);
    sub.circuitSymbols.push(symPin, symProbe);
    sub.wires.push(
      makeWire("w-sub-in", sub.logicalCircuitId, symPin.jams[0].absolutePoint, symProbe.jams[0].absolutePoint),
    );
    project.pins.push(busPin);
    project.logicalCircuits.push(sub);

    const synced = syncProjectLogicalCircuits(project);
    const syncedMain = synced.logicalCircuits.find((c) => c.logicalCircuitId === main.logicalCircuitId)!;
    const syncedSub = synced.logicalCircuits.find((c) => c.logicalCircuitId === sub.logicalCircuitId)!;

    const btn = createCircuitButton("btn-ext", "Drive", true, "right");
    const symBtn = createCircuitSymbol(btn, syncedMain.logicalCircuitId, 2, 4, "up", "sym-ext-btn");
    const symSub = createCircuitSymbol(syncedSub, syncedMain.logicalCircuitId, 8, 4, "up", "sym-sub-inst");
    const busJam = symSub.jams[0];

    syncedMain.circuitSymbols.push(symBtn, symSub);
    syncedMain.wires.push(
      makeWire("w-main", syncedMain.logicalCircuitId, symBtn.jams[0].absolutePoint, busJam.absolutePoint),
    );

    const runner = new CircuitRunner(syncedMain);
    const map = runner.circuitMap;
    const cleanUp = map.analyzeCleanUp();
    expect(cleanUp.unusedSymbolIds.has("sym-ext-btn")).toBe(false);
    expect(cleanUp.unusedSymbolIds.has("sym-sub-inst")).toBe(false);

    runner.step(1);
    expect(runner.getSnapshot().probes["sym-sub-inst/probe-inside"]?.value).toBe(0);

    runner.toggleButton("btn-ext");
    runner.step(1);
    expect(runner.getSnapshot().probes["sym-sub-inst/probe-inside"]?.value).toBe(1);

    runner.toggleButton("btn-ext");
    runner.step(1);
    expect(runner.getSnapshot().probes["sym-sub-inst/probe-inside"]?.value).toBe(0);
    runner.dispose();
  });

  it("hält mehrere Tri-State-Treiber an einem gemeinsamen Subschaltungs-Bus aktiv und schaltet bidirektional", () => {
    const project = createEmptyCircuitProject("SharedTriBusTest", "Main");
    const main = project.logicalCircuits[0];

    const createDriverUnit = (idSuffix: string, label: string): LogicalCircuit => {
      const unit = createDefaultLogicalCircuit(`unit-${idSuffix}`, `Unit-${label}`);
      const { pin: busPin, pinCircuit: busPinCircuit } = createPinCircuit(
        `pin-bus-${idSuffix}`,
        unit.logicalCircuitId,
        "output",
        "Bus",
        1,
        "right",
      );
      const dataBtn = createCircuitButton(`btn-data-${idSuffix}`, `D${label}`, true, "right");
      const enBtn = createCircuitButton(`btn-en-${idSuffix}`, `EN${label}`, true, "right");
      const tri = createGate("triState1", 1, false);
      const innerProbe = createCircuitProbe(`probe-in-${idSuffix}`, `Read${label}`, "left");

      const symData = createCircuitSymbol(dataBtn, unit.logicalCircuitId, 2, 4, "up", `sym-d-${idSuffix}`);
      const symEn = createCircuitSymbol(enBtn, unit.logicalCircuitId, 2, 10, "up", `sym-en-${idSuffix}`);
      const symTri = createCircuitSymbol(tri, unit.logicalCircuitId, 8, 2, "up", `sym-tri-${idSuffix}`);
      const symPin = createCircuitSymbol(busPinCircuit, unit.logicalCircuitId, 14, 4, "up", `sym-pin-${idSuffix}`);
      const symProbe = createCircuitSymbol(innerProbe, unit.logicalCircuitId, 18, 8, "up", `sym-probe-${idSuffix}`);

      const triDataIn = symTri.jams.find((j) => j.pin.name === "In")!;
      const triEnableIn = symTri.jams.find((j) => j.pin.name === "Enable")!;
      const triOut = symTri.jams.find((j) => j.pin.name === "Out")!;

      unit.logicalPins.push(busPin);
      unit.circuitSymbols.push(symData, symEn, symTri, symPin, symProbe);
      unit.wires.push(
        makeWire(`w-d-${idSuffix}`, unit.logicalCircuitId, symData.jams[0].absolutePoint, triDataIn.absolutePoint),
        makeWire(`w-en-1-${idSuffix}`, unit.logicalCircuitId, symEn.jams[0].absolutePoint, {
          x: triEnableIn.absolutePoint.x,
          y: symEn.jams[0].absolutePoint.y,
        }),
        makeWire(
          `w-en-2-${idSuffix}`,
          unit.logicalCircuitId,
          { x: triEnableIn.absolutePoint.x, y: symEn.jams[0].absolutePoint.y },
          triEnableIn.absolutePoint,
        ),
        makeWire(`w-out-${idSuffix}`, unit.logicalCircuitId, triOut.absolutePoint, symPin.jams[0].absolutePoint),
        makeWire(
          `w-tap-${idSuffix}`,
          unit.logicalCircuitId,
          symPin.jams[0].absolutePoint,
          symProbe.jams[0].absolutePoint,
        ),
      );
      project.pins.push(busPin);
      return unit;
    };

    const unitA = createDriverUnit("a", "A");
    const unitB = createDriverUnit("b", "B");
    project.logicalCircuits.push(unitA, unitB);

    const synced = syncProjectLogicalCircuits(project);
    const syncedMain = synced.logicalCircuits.find((c) => c.logicalCircuitId === main.logicalCircuitId)!;
    const syncedA = synced.logicalCircuits.find((c) => c.logicalCircuitId === unitA.logicalCircuitId)!;
    const syncedB = synced.logicalCircuits.find((c) => c.logicalCircuitId === unitB.logicalCircuitId)!;

    const symA = createCircuitSymbol(syncedA, syncedMain.logicalCircuitId, 4, 4, "up", "sym-unit-a");
    const symB = createCircuitSymbol(syncedB, syncedMain.logicalCircuitId, 4, 10, "up", "sym-unit-b");
    const busProbe = createCircuitProbe("probe-bus", "BusProbe", "left");
    const symBusProbe = createCircuitSymbol(busProbe, syncedMain.logicalCircuitId, 14, 6, "up", "sym-bus-probe");

    const busPtA = symA.jams[0].absolutePoint;
    const busPtB = symB.jams[0].absolutePoint;
    const busProbePt = symBusProbe.jams[0].absolutePoint;

    syncedMain.circuitSymbols.push(symA, symB, symBusProbe);
    syncedMain.wires.push(
      makeWire("w-bus-a", syncedMain.logicalCircuitId, busPtA, { x: busProbePt.x, y: busPtA.y }),
      makeWire("w-bus-b", syncedMain.logicalCircuitId, busPtB, { x: busProbePt.x, y: busPtB.y }),
      makeWire("w-bus-spine", syncedMain.logicalCircuitId, { x: busProbePt.x, y: busPtA.y }, busPtB.y >= busProbePt.y
        ? { x: busProbePt.x, y: busPtB.y }
        : busProbePt),
      makeWire("w-bus-to-probe", syncedMain.logicalCircuitId, { x: busProbePt.x, y: busPtA.y }, busProbePt),
    );

    const runner = new CircuitRunner(syncedMain);
    const map = runner.circuitMap;
    const cleanUp = map.analyzeCleanUp();
    expect(cleanUp.unusedSymbolIds.has("sym-unit-a")).toBe(false);
    expect(cleanUp.unusedSymbolIds.has("sym-unit-b")).toBe(false);

    const childA = map.child(symA)!;
    const childB = map.child(symB)!;
    expect(childA.analyzeCleanUp().unusedSymbolIds.size).toBe(0);
    expect(childB.analyzeCleanUp().unusedSymbolIds.size).toBe(0);

    // Treiber A (1) aktiviert -> Bus & Empfänger in Unit B erhalten 1
    runner.toggleButton("sym-unit-a/btn-data-a");
    runner.toggleButton("sym-unit-a/btn-en-a");
    runner.step(1);
    expect(runner.getSnapshot().probes["probe-bus"]?.value).toBe(1);
    expect(runner.getSnapshot().probes["sym-unit-b/probe-in-b"]?.value).toBe(1);

    // Treiber A deaktivieren, Treiber B (0) aktivieren -> Bus & Empfänger in Unit A erhalten 0
    runner.toggleButton("sym-unit-a/btn-en-a");
    runner.toggleButton("sym-unit-b/btn-en-b");
    runner.step(1);
    expect(runner.getSnapshot().probes["probe-bus"]?.value).toBe(0);
    expect(runner.getSnapshot().probes["sym-unit-a/probe-in-a"]?.value).toBe(0);

    // Treiber B auf 1 umschalten -> Bus & Unit A erhalten 1
    runner.toggleButton("sym-unit-b/btn-data-b");
    runner.step(1);
    expect(runner.getSnapshot().probes["probe-bus"]?.value).toBe(1);
    expect(runner.getSnapshot().probes["sym-unit-a/probe-in-a"]?.value).toBe(1);
    runner.dispose();
  });

  it("kompiliert 8 Bit PC.lcweb vollständig aktiv und überträgt Werte bidirektional zwischen 8 Bit Input, Bus LED und A-Register", () => {
    const rawJson = loadProjectFile("../assets/8 Bit PC.lcweb");
    const { project } = parseProjectFileText(rawJson);
    const root = project.logicalCircuits.find(
      (c) => c.logicalCircuitId === project.project.logicalCircuitId,
    )!;

    const runner = new CircuitRunner(root);
    const map = runner.circuitMap;

    // Alle Haupt-Bauteile inkl. Input 8 Bit, 3 Registern und 8 Bit Bus LED müssen aktiv sein
    const mainCleanUp = map.analyzeCleanUp();
    const inputInfo = findSubCircuitByName(map, "Input 8 Bit");
    const busLedSub = findSubCircuitByName(map, "LED, Tri State, 8 Bit Bus");
    const regASub = findSubCircuitByName(map, "Register 8 Bit LED", 0);
    const regXSub = findSubCircuitByName(map, "Register 8 Bit LED", 1);
    const regYSub = findSubCircuitByName(map, "Register 8 Bit LED", 2);
    const micSub = findSubCircuitByName(map, "Manual Instruction Controller");

    expect(mainCleanUp.unusedSymbolIds.has(inputInfo.symbol.circuitSymbolId)).toBe(false);
    expect(mainCleanUp.unusedSymbolIds.has(busLedSub.symbol.circuitSymbolId)).toBe(false);
    expect(mainCleanUp.unusedSymbolIds.has(regASub.symbol.circuitSymbolId)).toBe(false);
    expect(mainCleanUp.unusedSymbolIds.has(regXSub.symbol.circuitSymbolId)).toBe(false);
    expect(mainCleanUp.unusedSymbolIds.has(regYSub.symbol.circuitSymbolId)).toBe(false);
    expect(mainCleanUp.unusedSymbolIds.has(micSub.symbol.circuitSymbolId)).toBe(false);

    // Keiner der 9 Taster in Input 8 Bit darf als ungenutzt markiert sein
    const inputCleanUp = inputInfo.childMap.analyzeCleanUp();
    for (const sym of inputInfo.childMap.circuit.circuitSymbols) {
      if (sym.circuit.kind === "circuitButton") {
        expect(inputCleanUp.unusedSymbolIds.has(sym.circuitSymbolId)).toBe(false);
      }
    }

    runner.step(1);
    const initialSnap = runner.getSnapshot();
    const matrixKeys = Object.keys(initialSnap.ledMatrices ?? {});
    expect(matrixKeys).toHaveLength(5);

    const busLedInner = findSubCircuitByName(busLedSub.childMap, "LED, Tri State, 8 Bit");
    const busMatrixSym = busLedInner.childMap.circuit.circuitSymbols.find((s) => s.circuit.kind === "ledMatrix")!;
    const busMatrixId = getLedMatrixInstanceId(busLedInner.childMap, busMatrixSym);

    const regAInner = findSubCircuitByName(regASub.childMap, "LED, Tri State, 8 Bit");
    const regAMatrixSym = regAInner.childMap.circuit.circuitSymbols.find((s) => s.circuit.kind === "ledMatrix")!;
    const regAMatrixId = getLedMatrixInstanceId(regAInner.childMap, regAMatrixSym);

    expect(busMatrixId).not.toBe(regAMatrixId);

    // 8 Bit Input: EN + Bits 5 & 6 aktivieren (0b01100000) -> Bus LED zeigt Bits 5 & 6 High (2=Grün) und übrige Bits Low (1=Rot)
    runner.toggleButton(findButtonIdByNotation(inputInfo.childMap, "EN"));
    runner.toggleButton(findButtonIdByNotation(inputInfo.childMap, "5"));
    runner.toggleButton(findButtonIdByNotation(inputInfo.childMap, "6"));
    runner.step(1);

    const afterInputSnap = runner.getSnapshot();
    expect(afterInputSnap.ledMatrices?.[busMatrixId]).toEqual([[1, 2, 2, 1, 1, 1, 1, 1]]);
    // A-Register bleibt noch bei 0 (alle Bits Low/Rot = 1)
    expect(afterInputSnap.ledMatrices?.[regAMatrixId]).toEqual([[1, 1, 1, 1, 1, 1, 1, 1]]);

    // Wert über Manual Instruction Controller (A-Register CS=1, WE=0 + manueller Clock-Pulse) in Register A übernehmen
    const micButtons = Object.keys(afterInputSnap.buttons).filter((id) => id.startsWith(micSub.symbol.circuitSymbolId));
    expect(micButtons.length).toBeGreaterThan(0);
    const regAControl = findSubCircuitByName(micSub.childMap, "Manual Control CS / WE", 0);
    const powerControl = findSubCircuitByName(micSub.childMap, "Power");

    runner.toggleButton(findButtonIdByNotation(regAControl.childMap, "CS"));
    runner.step(2);
    runner.setButtonState(findButtonIdByNotation(powerControl.childMap, "Pulse"), true);
    runner.step(2);
    runner.setButtonState(findButtonIdByNotation(powerControl.childMap, "Pulse"), false);
    runner.step(1);

    const afterWriteSnap = runner.getSnapshot();
    expect(afterWriteSnap.ledMatrices?.[regAMatrixId]).toEqual([[1, 2, 2, 1, 1, 1, 1, 1]]);

    // Input 8 Bit abschalten (EN = 0, Bits 5 & 6 = 0) & WE = 1 (CS = 1 bleibt aktiv -> Read auf Bus) -> Register A treibt den Bus zurück auf Bus LED
    runner.toggleButton(findButtonIdByNotation(inputInfo.childMap, "EN"));
    runner.toggleButton(findButtonIdByNotation(inputInfo.childMap, "5"));
    runner.toggleButton(findButtonIdByNotation(inputInfo.childMap, "6"));
    runner.toggleButton(findButtonIdByNotation(regAControl.childMap, "WE"));
    runner.step(1);

    const afterReadbackSnap = runner.getSnapshot();
    expect(afterReadbackSnap.ledMatrices?.[busMatrixId]).toEqual([[1, 2, 2, 1, 1, 1, 1, 1]]);
    runner.dispose();
  });

  it("kompiliert auch die XML-Referenzdatei 8 Bit PC.CircuitProject mit aktivem Input-8-Bit-Bus", () => {
    const rawXml = loadProjectFile("../assets/8 Bit PC.CircuitProject");
    const project = parseLogicCircuitXml(rawXml);
    const root = project.logicalCircuits.find(
      (c) => c.logicalCircuitId === project.project.logicalCircuitId,
    )!;

    const runner = new CircuitRunner(root);
    const map = runner.circuitMap;

    const mainCleanUp = map.analyzeCleanUp();
    const inputInfo = findSubCircuitByName(map, "Input 8 Bit");
    const busLedSub = findSubCircuitByName(map, "LED, Tri State, 8 Bit Bus");
    expect(mainCleanUp.unusedSymbolIds.has(inputInfo.symbol.circuitSymbolId)).toBe(false);
    expect(mainCleanUp.unusedSymbolIds.has(busLedSub.symbol.circuitSymbolId)).toBe(false);

    runner.toggleButton(findButtonIdByNotation(inputInfo.childMap, "EN"));
    runner.toggleButton(findButtonIdByNotation(inputInfo.childMap, "0"));
    runner.step(1);

    const busLedInner = findSubCircuitByName(busLedSub.childMap, "LED, Tri State, 8 Bit");
    const busMatrixSym = busLedInner.childMap.circuit.circuitSymbols.find((s) => s.circuit.kind === "ledMatrix")!;
    const busMatrixId = getLedMatrixInstanceId(busLedInner.childMap, busMatrixSym);

    expect(runner.getSnapshot().ledMatrices?.[busMatrixId]).toEqual([[1, 1, 1, 1, 1, 1, 1, 2]]);
    runner.dispose();
  });
});
