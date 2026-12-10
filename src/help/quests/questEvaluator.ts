import type CircuitProject from "../../types/circuit/circuitProject";
import type CircuitSymbol from "../../types/circuit/circuitSymbol";
import type Gate from "../../types/circuit/gate";
import type LogicalCircuit from "../../types/circuit/logicalCircuit";
import { STATE_OFF, STATE_ON1 } from "../../types/simulation/state";

import FunctionSensor from "../../simulation/functions/io/functionSensor";
import CircuitTestSocket, { DEFAULT_MAX_TRUTH_TABLE_ROWS } from "../../simulation/truthTable/circuitTestSocket";
import { ExpressionParser } from "../../simulation/truthTable/expressionParser";
import { createCircuitSymbol, createPinCircuit } from "../../utils/circuitLayout";

import { parseQuestMarker } from "./questMarkers";
import type {
  QuestCaseResult,
  QuestConstraints,
  QuestConstraintViolation,
  QuestDefinition,
  QuestEvaluationResult,
  QuestOutputValue,
} from "./questTypes";

function resolveGateCanonicalType(symbol: CircuitSymbol): string | null {
  if (symbol.circuit.kind === "subCircuit") {
    return "subCircuit";
  }
  if (symbol.circuit.kind !== "gate") {
    return null;
  }

  const gate = symbol.circuit as Gate;
  if (gate.gateType === "led" || gate.gateType === "nop") {
    if (gate.gateType === "nop" && gate.invertedOutput) {
      return "not";
    }
    return null;
  }
  if (gate.gateType === "and" && gate.invertedOutput) {
    return "nand";
  }
  if (gate.gateType === "or" && gate.invertedOutput) {
    return "nor";
  }
  if (gate.gateType === "xor" && gate.invertedOutput) {
    return "xnor";
  }
  return gate.gateType;
}

// Zählt alle vom Nutzer platzierten, nicht-gesperrten Logikgatter und Subschaltungen
export function countQuestGates(circuit: LogicalCircuit): number {
  let count = 0;
  for (const symbol of circuit.circuitSymbols) {
    if (parseQuestMarker(symbol.circuit.note) !== null) {
      continue;
    }
    const gateType = resolveGateCanonicalType(symbol);
    if (gateType !== null) {
      count++;
    }
  }
  return count;
}

// Prüft Bauteil-Constraints (erlaubte/verbotene Gatter und maximales Gatterlimit)
export function evaluateQuestConstraints(
  circuit: LogicalCircuit,
  constraints?: QuestConstraints,
): { gateCount: number; violations: QuestConstraintViolation[] } {
  const gateCount = countQuestGates(circuit);
  const violations: QuestConstraintViolation[] = [];
  if (!constraints) {
    return { gateCount, violations };
  }

  const allowedSet = constraints.allowedGates
    ? new Set(constraints.allowedGates.map((g) => g.trim().toLowerCase()))
    : null;
  const forbiddenSet = constraints.forbiddenGates
    ? new Set(constraints.forbiddenGates.map((g) => g.trim().toLowerCase()))
    : null;

  for (const symbol of circuit.circuitSymbols) {
    if (parseQuestMarker(symbol.circuit.note) !== null) {
      continue;
    }
    const gateType = resolveGateCanonicalType(symbol);
    if (!gateType) {
      continue;
    }
    const normalized = gateType.toLowerCase();
    if (forbiddenSet && forbiddenSet.has(normalized)) {
      violations.push({
        kind: "forbiddenGate",
        gateType,
        symbolId: symbol.circuitSymbolId,
      });
    }
    if (allowedSet && !allowedSet.has(normalized)) {
      violations.push({
        kind: "disallowedGate",
        gateType,
        symbolId: symbol.circuitSymbolId,
      });
    }
  }

  if (constraints.maxGates !== undefined && gateCount > constraints.maxGates) {
    violations.push({
      kind: "maxGatesExceeded",
      gateCount,
      maxGates: constraints.maxGates,
    });
  }

  return { gateCount, violations };
}

// Ersetzt alle @quest:in/*- und @quest:out/*-Bauteile im In-Memory-Klon exakt am Anschlusspunkt durch virtuelle Pins
export function buildQuestTestCircuit(circuit: LogicalCircuit): LogicalCircuit {
  let virtualIndex = 0;

  const replacedSymbols = circuit.circuitSymbols.map((symbol) => {
    const marker = parseQuestMarker(symbol.circuit.note);
    if (!marker || marker.role === "lock") {
      return symbol;
    }

    const jam = symbol.jams[0];
    const bitWidth = marker.bitWidth ?? jam?.pin.bitWidth ?? symbol.circuit.pins[0]?.bitWidth ?? 1;
    const pinType = marker.role === "in" ? "input" : "output";
    const pinId = `quest-${marker.role}-${symbol.circuitSymbolId}`;
    const { pinCircuit } = createPinCircuit(
      pinId,
      circuit.logicalCircuitId,
      pinType,
      marker.name,
      bitWidth,
      pinType === "input" ? "right" : "left",
      false,
      virtualIndex++,
      symbol.circuit.symbolWidth,
      symbol.circuit.symbolHeight,
    );

    const virtualSymbol = createCircuitSymbol(
      pinCircuit,
      circuit.logicalCircuitId,
      symbol.x,
      symbol.y,
      symbol.rotation,
      symbol.circuitSymbolId,
    );

    if (jam && virtualSymbol.jams[0]) {
      virtualSymbol.jams[0] = {
        ...virtualSymbol.jams[0],
        x: jam.x,
        y: jam.y,
        absolutePoint: { ...jam.absolutePoint },
        effectivePinType: pinType === "input" ? "output" : "input",
      };
    }

    return virtualSymbol;
  });

  return {
    ...circuit,
    circuitSymbols: replacedSymbols,
    wires: [...circuit.wires],
    textNotes: [...circuit.textNotes],
  };
}

function readSocketOutputValue(
  socket: CircuitTestSocket,
  outputName: string,
): QuestOutputValue {
  const outputSocket = socket.outputs.find((o) => o.pin.name === outputName);
  if (!outputSocket?.function) {
    return "unconnected";
  }

  const fn = outputSocket.function;
  let value = 0;
  for (let b = 0; b < fn.parameterCount; b++) {
    const state = fn.get(b);
    if (state === STATE_OFF) {
      return "undefined";
    }
    if (state === STATE_ON1) {
      value |= 1 << b;
    }
  }
  return value >>> 0;
}

function applySocketInputs(
  socket: CircuitTestSocket,
  inputs: Record<string, number>,
): void {
  for (const [name, rawValue] of Object.entries(inputs)) {
    const inputSocket = socket.inputs.find((i) => i.pin.name === name);
    if (inputSocket?.function) {
      inputSocket.function.value = rawValue | 0;
      socket.circuitState.markUpdated(inputSocket.function);
    }
  }
}

function compareExpectedOutputs(
  socket: CircuitTestSocket,
  expected: Record<string, number>,
): { passed: boolean; actual: Record<string, QuestOutputValue> } {
  const actual: Record<string, QuestOutputValue> = {};
  let passed = true;

  for (const [outName, expectedVal] of Object.entries(expected)) {
    const actualVal = readSocketOutputValue(socket, outName);
    actual[outName] = actualVal;
    if (typeof actualVal !== "number" || actualVal !== (expectedVal >>> 0)) {
      passed = false;
    }
  }

  return { passed, actual };
}

function evaluateCombinationalVectors(
  socket: CircuitTestSocket,
  vectors: ReadonlyArray<{ label?: string; inputs: Record<string, number>; expected: Record<string, number> }>,
): { cases: QuestCaseResult[]; oscillation: boolean } {
  const cases: QuestCaseResult[] = [];
  let oscillation = false;

  for (const inputSocket of socket.inputs) {
    if (inputSocket.function) {
      inputSocket.function.value = 0;
      socket.circuitState.markUpdated(inputSocket.function);
    }
  }

  for (let idx = 0; idx < vectors.length; idx++) {
    const vec = vectors[idx]!;
    applySocketInputs(socket, vec.inputs);

    if (!socket.evaluate()) {
      oscillation = true;
      cases.push({
        index: idx,
        label: vec.label ?? `Test ${idx + 1}`,
        passed: false,
        inputs: { ...vec.inputs },
        expected: { ...vec.expected },
        actual: Object.fromEntries(Object.keys(vec.expected).map((k) => [k, "undefined" as QuestOutputValue])),
      });
      break;
    }

    const { passed, actual } = compareExpectedOutputs(socket, vec.expected);
    cases.push({
      index: idx,
      label: vec.label ?? `Test ${idx + 1}`,
      passed,
      inputs: { ...vec.inputs },
      expected: { ...vec.expected },
      actual,
    });
  }

  return { cases, oscillation };
}

function evaluateCombinationalValidator(
  socket: CircuitTestSocket,
  validatorExpr: string,
  maxRows?: number,
): { cases: QuestCaseResult[]; oscillation: boolean; error?: string } {
  const parser = new ExpressionParser(socket);
  const predicate = parser.parsePredicate(validatorExpr, false);
  if (!predicate || parser.errorCount > 0) {
    return {
      cases: [],
      oscillation: false,
      error: parser.errorText || "Ungültiger Validator-Ausdruck.",
    };
  }

  const truthTable = socket.buildTruthTable({
    maxCount: maxRows ?? DEFAULT_MAX_TRUTH_TABLE_ROWS,
  });

  if (truthTable.oscillation || !truthTable.rows) {
    return {
      cases: [],
      oscillation: true,
      error: "Schaltung oszilliert während der Wahrheitstabellen-Prüfung.",
    };
  }

  const cases: QuestCaseResult[] = truthTable.rows.map((row, idx) => {
    const inputs: Record<string, number> = {};
    for (let i = 0; i < socket.inputs.length; i++) {
      inputs[socket.inputs[i]!.pin.name] = row.input[i] ?? 0;
    }

    const actual: Record<string, QuestOutputValue> = {};
    for (let o = 0; o < socket.outputs.length; o++) {
      const name = socket.outputs[o]!.pin.name;
      actual[name] = row.output ? (row.output[o] ?? "undefined") : "undefined";
    }

    const passed = row.output !== null && predicate(row);
    return {
      index: idx,
      label: `Row ${idx + 1}`,
      passed,
      inputs,
      expected: {},
      actual,
    };
  });

  return { cases, oscillation: false };
}

function evaluateSequentialSteps(
  socket: CircuitTestSocket,
  steps: ReadonlyArray<{
    label?: string;
    inputs: Record<string, number>;
    clock?: string;
    ticks?: number;
    expected?: Record<string, number>;
  }>,
): { cases: QuestCaseResult[]; oscillation: boolean } {
  const cases: QuestCaseResult[] = [];
  let oscillation = false;

  for (const inputSocket of socket.inputs) {
    if (inputSocket.function) {
      inputSocket.function.value = 0;
      socket.circuitState.markUpdated(inputSocket.function);
    }
  }
  if (!socket.evaluate()) {
    return { cases: [], oscillation: true };
  }

  // Power-On-Reset-Sensoren (z. B. POR-Serie "0:1 2:0") über 4 Warmup-Ticks auslösen
  const sensors = socket.circuitState.functions.filter(
    (fn): fn is FunctionSensor => fn instanceof FunctionSensor,
  );
  if (sensors.length > 0) {
    for (let tick = 0; tick < 4; tick++) {
      for (const sensor of sensors) {
        if (sensor.flip()) {
          socket.circuitState.markUpdated(sensor);
        }
      }
      if (!socket.evaluate()) {
        return { cases: [], oscillation: true };
      }
    }
  }

  for (let idx = 0; idx < steps.length; idx++) {
    const step = steps[idx]!;
    applySocketInputs(socket, step.inputs);

    if (step.clock) {
      const clockSocket = socket.inputs.find((i) => i.pin.name === step.clock);
      const ticks = step.ticks ?? 1;
      if (clockSocket?.function) {
        for (let t = 0; t < ticks; t++) {
          clockSocket.function.value = 0;
          socket.circuitState.markUpdated(clockSocket.function);
          if (!socket.evaluate()) {
            oscillation = true;
            break;
          }
          clockSocket.function.value = 1;
          socket.circuitState.markUpdated(clockSocket.function);
          if (!socket.evaluate()) {
            oscillation = true;
            break;
          }
        }
      }
    } else if (!socket.evaluate()) {
      oscillation = true;
    }

    if (oscillation) {
      cases.push({
        index: idx,
        label: step.label ?? `Step ${idx + 1}`,
        passed: false,
        inputs: { ...step.inputs },
        expected: step.expected ? { ...step.expected } : {},
        actual: step.expected
          ? Object.fromEntries(Object.keys(step.expected).map((k) => [k, "undefined" as QuestOutputValue]))
          : {},
      });
      break;
    }

    if (step.expected) {
      const { passed, actual } = compareExpectedOutputs(socket, step.expected);
      cases.push({
        index: idx,
        label: step.label ?? `Step ${idx + 1}`,
        passed,
        inputs: { ...step.inputs },
        expected: { ...step.expected },
        actual,
      });
    }
  }

  return { cases, oscillation };
}

// Wertet eine gebaute Schaltung gegen eine Quest-Definition vollständig clientseitig aus
export function evaluateQuest(
  circuit: LogicalCircuit,
  quest: QuestDefinition,
  project?: CircuitProject,
): QuestEvaluationResult {
  const { gateCount, violations } = evaluateQuestConstraints(circuit, quest.constraints);
  const testCircuit = buildQuestTestCircuit(circuit);
  const testProject = project
    ? {
      ...project,
      logicalCircuits: project.logicalCircuits.map((c) => (
        c.logicalCircuitId === testCircuit.logicalCircuitId ? testCircuit : c
      )),
    }
    : undefined;

  const socket = new CircuitTestSocket(testCircuit, testProject);

  let cases: QuestCaseResult[] = [];
  let oscillation = false;
  let error: string | undefined;

  if (quest.tests.mode === "combinational") {
    if (quest.tests.validator !== undefined) {
      const res = evaluateCombinationalValidator(socket, quest.tests.validator, quest.tests.maxRows);
      cases = res.cases;
      oscillation = res.oscillation;
      error = res.error;
    } else {
      const res = evaluateCombinationalVectors(socket, quest.tests.vectors);
      cases = res.cases;
      oscillation = res.oscillation;
    }
  } else {
    const res = evaluateSequentialSteps(socket, quest.tests.steps);
    cases = res.cases;
    oscillation = res.oscillation;
  }

  const passedCases = cases.filter((c) => c.passed).length;
  const firstFailure = cases.find((c) => !c.passed) ?? null;
  const passed = (
    !error &&
    !oscillation &&
    violations.length === 0 &&
    cases.length > 0 &&
    passedCases === cases.length
  );
  const parAchieved = Boolean(
    passed &&
    quest.constraints?.parGates !== undefined &&
    gateCount <= quest.constraints.parGates,
  );

  return {
    questId: quest.id,
    passed,
    totalCases: cases.length,
    passedCases,
    cases,
    firstFailure,
    gateCount,
    parGates: quest.constraints?.parGates,
    parAchieved,
    constraintViolations: violations,
    oscillation,
    error,
  };
}
