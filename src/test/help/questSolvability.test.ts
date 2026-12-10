import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import type GridPoint from "../../types/canvas/gridPoint";
import type Wire from "../../types/circuit/wire";

import { createCircuitSymbol, createGate } from "../../utils/circuitLayout";
import { parseProjectFileText } from "../../utils/storage/projectFileUtils";

import { evaluateQuest } from "../../help/quests/questEvaluator";
import { validateQuestDefinition } from "../../help/quests/questLoader";

function makeWire(wireId: string, logicalCircuitId: string, p1: GridPoint, p2: GridPoint): Wire {
  return {
    wireId,
    logicalCircuitId,
    x1: p1.x,
    y1: p1.y,
    x2: p2.x,
    y2: p2.y,
    point1: p1,
    point2: p2,
  };
}

describe("Quest Solvability (T-132)", () => {
  it("löst nand-only-xor mit exakt 4 NAND-Gattern und lehnt nicht-erlaubte Gatter ab", () => {
    const questPath = path.resolve(process.cwd(), "public/help/quests/nand-only-xor.quest.json");
    const quest = validateQuestDefinition(JSON.parse(fs.readFileSync(questPath, "utf8")));
    const starterPath = path.resolve(process.cwd(), "public/help", quest.starterSrc);
    const project = parseProjectFileText(fs.readFileSync(starterPath, "utf8")).project;
    const circuit = project.logicalCircuits[0]!;

    const symA = circuit.circuitSymbols.find((s) => s.circuit.note.includes("@quest:in:A"))!;
    const symB = circuit.circuitSymbols.find((s) => s.circuit.note.includes("@quest:in:B"))!;
    const symY = circuit.circuitSymbols.find((s) => s.circuit.note.includes("@quest:out:Y"))!;

    const n1 = createCircuitSymbol(createGate("and", 2, true), circuit.logicalCircuitId, 8, 5, "up", "nand-1");
    const n2 = createCircuitSymbol(createGate("and", 2, true), circuit.logicalCircuitId, 14, 2, "up", "nand-2");
    const n3 = createCircuitSymbol(createGate("and", 2, true), circuit.logicalCircuitId, 14, 8, "up", "nand-3");
    const n4 = createCircuitSymbol(createGate("and", 2, true), circuit.logicalCircuitId, 20, 5, "up", "nand-4");

    const solved = {
      ...circuit,
      circuitSymbols: [...circuit.circuitSymbols, n1, n2, n3, n4],
      wires: [
        makeWire("nw1", circuit.logicalCircuitId, symA.jams[0]!.absolutePoint, n1.jams[0]!.absolutePoint),
        makeWire("nw2", circuit.logicalCircuitId, symB.jams[0]!.absolutePoint, n1.jams[1]!.absolutePoint),
        makeWire("nw3", circuit.logicalCircuitId, symA.jams[0]!.absolutePoint, n2.jams[0]!.absolutePoint),
        makeWire("nw4", circuit.logicalCircuitId, n1.jams[2]!.absolutePoint, n2.jams[1]!.absolutePoint),
        makeWire("nw5", circuit.logicalCircuitId, n1.jams[2]!.absolutePoint, n3.jams[0]!.absolutePoint),
        makeWire("nw6", circuit.logicalCircuitId, symB.jams[0]!.absolutePoint, n3.jams[1]!.absolutePoint),
        makeWire("nw7", circuit.logicalCircuitId, n2.jams[2]!.absolutePoint, n4.jams[0]!.absolutePoint),
        makeWire("nw8", circuit.logicalCircuitId, n3.jams[2]!.absolutePoint, n4.jams[1]!.absolutePoint),
        makeWire("nw9", circuit.logicalCircuitId, n4.jams[2]!.absolutePoint, symY.jams[0]!.absolutePoint),
      ],
    };

    const res = evaluateQuest(solved, quest, project);
    expect(res.passed).toBe(true);
    expect(res.passedCases).toBe(4);
    expect(res.gateCount).toBe(4);
    expect(res.parAchieved).toBe(true);
    expect(res.constraintViolations).toHaveLength(0);

    // Ein direktes XOR-Gatter muss wegen allowedGates: ["nand"] abgewiesen werden
    const xorCheat = createCircuitSymbol(createGate("xor", 2, false), circuit.logicalCircuitId, 10, 5, "up", "xor-cheat");
    const cheated = {
      ...circuit,
      circuitSymbols: [...circuit.circuitSymbols, xorCheat],
      wires: [
        makeWire("cw1", circuit.logicalCircuitId, symA.jams[0]!.absolutePoint, xorCheat.jams[0]!.absolutePoint),
        makeWire("cw2", circuit.logicalCircuitId, symB.jams[0]!.absolutePoint, xorCheat.jams[1]!.absolutePoint),
        makeWire("cw3", circuit.logicalCircuitId, xorCheat.jams[2]!.absolutePoint, symY.jams[0]!.absolutePoint),
      ],
    };
    const cheatRes = evaluateQuest(cheated, quest, project);
    expect(cheatRes.passed).toBe(false);
    expect(cheatRes.constraintViolations.some((v) => v.kind === "disallowedGate" && v.gateType === "xor")).toBe(true);
  });

  it("löst alu-4bit über die 4-Bit-Stummel mit 1 NOT + 3 Carry-Gating-ANDs (Par=4)", () => {
    const questPath = path.resolve(process.cwd(), "public/help/quests/alu-4bit.quest.json");
    const quest = validateQuestDefinition(JSON.parse(fs.readFileSync(questPath, "utf8")));
    const starterPath = path.resolve(process.cwd(), "public/help", quest.starterSrc);
    const project = parseProjectFileText(fs.readFileSync(starterPath, "utf8")).project;
    const circuit = project.logicalCircuits[0]!;

    const ha = circuit.circuitSymbols.find((s) => s.circuit.kind === "logicalCircuit" && s.y === 5)!;
    const fa1 = circuit.circuitSymbols.find((s) => s.circuit.kind === "logicalCircuit" && s.y === 14)!;
    const fa2 = circuit.circuitSymbols.find((s) => s.circuit.kind === "logicalCircuit" && s.y === 23)!;
    const fa3 = circuit.circuitSymbols.find((s) => s.circuit.kind === "logicalCircuit" && s.y === 32)!;

    const notOp = createCircuitSymbol(createGate("not", 1, false), circuit.logicalCircuitId, 6, 11, "up", "alu-not-op");
    const and1 = createCircuitSymbol(createGate("and", 2, false), circuit.logicalCircuitId, 26, 12, "up", "alu-and-1");
    const and2 = createCircuitSymbol(createGate("and", 2, false), circuit.logicalCircuitId, 26, 21, "up", "alu-and-2");
    const and3 = createCircuitSymbol(createGate("and", 2, false), circuit.logicalCircuitId, 26, 30, "up", "alu-and-3");

    const haA = ha.jams.find((j) => j.pin.name === "A")!.absolutePoint;
    const haB = ha.jams.find((j) => j.pin.name === "B")!.absolutePoint;
    const haS = ha.jams.find((j) => j.pin.name === "S")!.absolutePoint;
    const haC = ha.jams.find((j) => j.pin.name === "C")!.absolutePoint;

    const faJam = (sym: typeof fa1, pinName: string): GridPoint => (
      sym.jams.find((j) => j.pin.name === pinName)!.absolutePoint
    );

    const solved = {
      ...circuit,
      circuitSymbols: [...circuit.circuitSymbols, notOp, and1, and2, and3],
      wires: [
        ...circuit.wires,
        // Op -> NOT(Op) -> AND1, AND2, AND3
        makeWire("aw-op", circuit.logicalCircuitId, { x: 5, y: 12 }, notOp.jams[0]!.absolutePoint),
        makeWire("aw-n1", circuit.logicalCircuitId, notOp.jams[1]!.absolutePoint, and1.jams[0]!.absolutePoint),
        makeWire("aw-n2", circuit.logicalCircuitId, notOp.jams[1]!.absolutePoint, and2.jams[0]!.absolutePoint),
        makeWire("aw-n3", circuit.logicalCircuitId, notOp.jams[1]!.absolutePoint, and3.jams[0]!.absolutePoint),
        // A0..A3 Stummel an HA / FA1 / FA2 / FA3
        makeWire("aw-a0", circuit.logicalCircuitId, { x: 15, y: 6 }, haA),
        makeWire("aw-a1", circuit.logicalCircuitId, { x: 15, y: 7 }, faJam(fa1, "A")),
        makeWire("aw-a2", circuit.logicalCircuitId, { x: 15, y: 8 }, faJam(fa2, "A")),
        makeWire("aw-a3", circuit.logicalCircuitId, { x: 15, y: 9 }, faJam(fa3, "A")),
        // B0..B3 Stummel (an Splitter B: x=11..14, y=28)
        makeWire("aw-b0", circuit.logicalCircuitId, { x: 11, y: 28 }, haB),
        makeWire("aw-b1", circuit.logicalCircuitId, { x: 12, y: 28 }, faJam(fa1, "B")),
        makeWire("aw-b2", circuit.logicalCircuitId, { x: 13, y: 28 }, faJam(fa2, "B")),
        makeWire("aw-b3", circuit.logicalCircuitId, { x: 14, y: 28 }, faJam(fa3, "B")),
        // Carry-Gating zwischen den 4 Addierstufen
        makeWire("aw-c0a", circuit.logicalCircuitId, haC, and1.jams[1]!.absolutePoint),
        makeWire("aw-c0b", circuit.logicalCircuitId, and1.jams[2]!.absolutePoint, faJam(fa1, "Cin")),
        makeWire("aw-c1a", circuit.logicalCircuitId, faJam(fa1, "Cout"), and2.jams[1]!.absolutePoint),
        makeWire("aw-c1b", circuit.logicalCircuitId, and2.jams[2]!.absolutePoint, faJam(fa2, "Cin")),
        makeWire("aw-c2a", circuit.logicalCircuitId, faJam(fa2, "Cout"), and3.jams[1]!.absolutePoint),
        makeWire("aw-c2b", circuit.logicalCircuitId, and3.jams[2]!.absolutePoint, faJam(fa3, "Cin")),
        // Sum0..Sum3 + Cout an die Ausgangs-Stummel (x=49, y=6..10)
        makeWire("aw-s0", circuit.logicalCircuitId, haS, { x: 49, y: 6 }),
        makeWire("aw-s1", circuit.logicalCircuitId, faJam(fa1, "S"), { x: 49, y: 7 }),
        makeWire("aw-s2", circuit.logicalCircuitId, faJam(fa2, "S"), { x: 49, y: 8 }),
        makeWire("aw-s3", circuit.logicalCircuitId, faJam(fa3, "S"), { x: 49, y: 9 }),
        makeWire("aw-co", circuit.logicalCircuitId, faJam(fa3, "Cout"), { x: 49, y: 10 }),
      ],
    };

    const res = evaluateQuest(solved, quest, project);
    expect(res.passed).toBe(true);
    expect(res.passedCases).toBe(12);
    expect(res.gateCount).toBe(4);
    expect(res.parAchieved).toBe(true);
  });
});
