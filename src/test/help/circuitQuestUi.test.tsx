import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import CircuitContextProvider from "../../contexts/circuitContext/provider";

import type GridPoint from "../../types/canvas/gridPoint";
import type Wire from "../../types/circuit/wire";

import { createCircuitSymbol, createGate } from "../../utils/circuitLayout";
import { parseProjectFileText } from "../../utils/storage/projectFileUtils";

import QuestHintsAccordion from "../../help/components/questHintsAccordion";
import QuestOverviewWidget from "../../help/components/questOverviewWidget";
import QuestTestRunnerPanel from "../../help/components/questTestRunnerPanel";
import { getMarkdownPlugin } from "../../help/plugins/pluginRegistry";
import { evaluateQuest } from "../../help/quests/questEvaluator";
import { validateQuestDefinition } from "../../help/quests/questLoader";
import { loadQuestProgress, recordQuestEvaluation, resetQuestProgressForIds } from "../../help/quests/questProgress";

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

describe("Quest UI, Plugins & Safety-Interlock Starter (T-130)", () => {
  it("registriert die Markdown-Plugins circuit-quest und quest-overview", () => {
    expect(getMarkdownPlugin("circuit-quest")).not.toBeNull();
    expect(getMarkdownPlugin("quest-overview")).not.toBeNull();
  });

  it("rendert QuestHintsAccordion mit Stufen-Hinweisen", () => {
    const html = renderToStaticMarkup(
      <QuestHintsAccordion
        hints={[
          { de: "Erster Hinweis", en: "First hint" },
          { de: "Zweiter Hinweis", en: "Second hint" },
        ]}
        helpLanguage="de"
      />,
    );

    expect(html).toContain("data-component=\"QuestHintsAccordion\"");
    expect(html).toContain("Hinweis 1");
    expect(html).toContain("Hinweis 2");
    expect(html).not.toContain("Erster Hinweis");
  });

  it("lädt safety-interlock.lcweb + .quest.json, schlägt im Starter-Stand fehl und besteht mit NOT + AND", () => {
    const questPath = path.resolve(process.cwd(), "public/help/quests/safety-interlock.quest.json");
    const lcwebPath = path.resolve(process.cwd(), "public/help/lcweb/quests/safety-interlock.lcweb");

    const quest = validateQuestDefinition(JSON.parse(fs.readFileSync(questPath, "utf8")));
    const starterProject = parseProjectFileText(fs.readFileSync(lcwebPath, "utf8")).project;
    const mainCircuit = starterProject.logicalCircuits[0]!;

    // Starter-Schaltung darf noch nicht bestehen
    const starterEval = evaluateQuest(mainCircuit, quest, starterProject);
    expect(starterEval.passed).toBe(false);
    expect(starterEval.passedCases).toBe(0);
    expect(starterEval.firstFailure?.actual.Motor).toBe("unconnected");

    // QuestTestRunnerPanel rendert sauber im CircuitContextProvider
    const runnerHtml = renderToStaticMarkup(
      <CircuitContextProvider initialProject={starterProject} isSandbox={true} isQuestMode={true}>
        <QuestTestRunnerPanel quest={quest} helpLanguage="de" />
      </CircuitContextProvider>,
    );
    expect(runnerHtml).toContain("data-component=\"QuestTestRunnerPanel\"");
    expect(runnerHtml).toContain("Lösung prüfen");
    expect(runnerHtml).toContain("Par ≤ 2");

    // Lösung mit NOT(Stop) + AND(Start, NOT(Stop)) -> Motor verdrahten
    const startSym = mainCircuit.circuitSymbols.find((s) => s.circuit.note.includes("@quest:in:Start"))!;
    const stopSym = mainCircuit.circuitSymbols.find((s) => s.circuit.note.includes("@quest:in:Stop"))!;
    const motorSym = mainCircuit.circuitSymbols.find((s) => s.circuit.note.includes("@quest:out:Motor"))!;

    const notGate = createCircuitSymbol(createGate("not", 1, false), mainCircuit.logicalCircuitId, 11, 13, "up", "sol-not");
    const andGate = createCircuitSymbol(createGate("and", 2, false), mainCircuit.logicalCircuitId, 19, 8, "up", "sol-and");

    const solvedCircuit = {
      ...mainCircuit,
      circuitSymbols: [...mainCircuit.circuitSymbols, notGate, andGate],
      wires: [
        makeWire("w1", mainCircuit.logicalCircuitId, stopSym.jams[0]!.absolutePoint, notGate.jams[0]!.absolutePoint),
        makeWire("w2", mainCircuit.logicalCircuitId, startSym.jams[0]!.absolutePoint, andGate.jams[0]!.absolutePoint),
        makeWire("w3", mainCircuit.logicalCircuitId, notGate.jams[1]!.absolutePoint, andGate.jams[1]!.absolutePoint),
        makeWire("w4", mainCircuit.logicalCircuitId, andGate.jams[2]!.absolutePoint, motorSym.jams[0]!.absolutePoint),
      ],
    };

    const solvedEval = evaluateQuest(solvedCircuit, quest, starterProject);
    expect(solvedEval.passed).toBe(true);
    expect(solvedEval.passedCases).toBe(4);
    expect(solvedEval.gateCount).toBe(2);
    expect(solvedEval.parAchieved).toBe(true);
  });

  it("rendert QuestOverviewWidget mit Fortschrittsanzeige, Schwierigkeits-Badge und Par-Stern", () => {
    const html = renderToStaticMarkup(
      <QuestOverviewWidget
        items={[
          {
            id: "safety-interlock",
            docPath: "quests/safety-interlock",
            difficulty: "beginner",
            title: { de: "Sicherheits-Verriegelung", en: "Safety Interlock" },
            summary: { de: "Kurzbeschreibung", en: "Summary" },
            parGates: 2,
          },
        ]}
        initialProgress={{
          "safety-interlock": {
            questId: "safety-interlock",
            solved: true,
            bestGateCount: 2,
            parAchieved: true,
            updatedAt: "2026-12-04T09:00:00.000Z",
          },
        }}
        helpLanguage="de"
      />,
    );

    expect(html).toContain("data-component=\"QuestOverviewWidget\"");
    expect(html).toContain("1 / 1 Quests gelöst");
    expect(html).toContain("Einsteiger");
    expect(html).toContain("Sicherheits-Verriegelung");
    expect(html).toContain("★");
    expect(html).toContain("Fortschritt zurücksetzen");

    const emptyHtml = renderToStaticMarkup(
      <QuestOverviewWidget
        items={[
          {
            id: "safety-interlock",
            docPath: "quests/safety-interlock",
            difficulty: "beginner",
            title: { de: "Sicherheits-Verriegelung", en: "Safety Interlock" },
            summary: { de: "Kurzbeschreibung", en: "Summary" },
            parGates: 2,
          },
        ]}
        initialProgress={{}}
        helpLanguage="de"
      />,
    );
    expect(emptyHtml).not.toContain("Fortschritt zurücksetzen");
  });

  it("setzt mit resetQuestProgressForIds nur die angegebenen Quests zurück", () => {
    const store = new Map<string, string>();
    const memoryStorage: Storage = {
      get length() {
        return store.size;
      },
      clear() {
        store.clear();
      },
      getItem(key: string) {
        return store.get(key) ?? null;
      },
      key(index: number) {
        return Array.from(store.keys())[index] ?? null;
      },
      removeItem(key: string) {
        store.delete(key);
      },
      setItem(key: string, value: string) {
        store.set(key, value);
      },
    };

    recordQuestEvaluation(
      {
        questId: "pack-a",
        passed: true,
        totalCases: 2,
        passedCases: 2,
        cases: [],
        firstFailure: null,
        gateCount: 1,
        parAchieved: false,
        constraintViolations: [],
        oscillation: false,
      },
      memoryStorage,
    );
    recordQuestEvaluation(
      {
        questId: "other-pack",
        passed: true,
        totalCases: 2,
        passedCases: 2,
        cases: [],
        firstFailure: null,
        gateCount: 1,
        parAchieved: false,
        constraintViolations: [],
        oscillation: false,
      },
      memoryStorage,
    );

    const afterReset = resetQuestProgressForIds(["pack-a"], memoryStorage);
    expect(afterReset["pack-a"]).toBeUndefined();
    expect(afterReset["other-pack"]?.solved).toBe(true);
    expect(loadQuestProgress(memoryStorage)["other-pack"]?.solved).toBe(true);
  });

  it("validiert alle 11 verfügbaren Quests und prüft Starter-Fehlschlag sowie Lösbarkeit (comparator-2bit & rising-edge-detector)", () => {
    const questIds = [
      "safety-interlock",
      "xor-from-basics",
      "mux-2to1",
      "half-adder",
      "full-adder",
      "majority-3bit",
      "comparator-2bit",
      "nand-only-xor",
      "decoder-2to4-enable",
      "rising-edge-detector",
      "alu-4bit",
      "mod3-counter",
    ];

    for (const id of questIds) {
      const questPath = path.resolve(process.cwd(), `public/help/quests/${id}.quest.json`);
      const quest = validateQuestDefinition(JSON.parse(fs.readFileSync(questPath, "utf8")));
      const starterPath = path.resolve(process.cwd(), "public/help", quest.starterSrc);
      const starterProject = parseProjectFileText(fs.readFileSync(starterPath, "utf8")).project;
      const starterEval = evaluateQuest(starterProject.logicalCircuits[0]!, quest, starterProject);
      expect(starterEval.passed, `Starter ${id} darf noch nicht bestehen`).toBe(false);
    }

    // Lösbarkeit von comparator-2bit inklusive top/bottom-Pin-Seiten verifizieren
    const compQuestPath = path.resolve(process.cwd(), "public/help/quests/comparator-2bit.quest.json");
    const compQuest = validateQuestDefinition(JSON.parse(fs.readFileSync(compQuestPath, "utf8")));
    const compProject = parseProjectFileText(
      fs.readFileSync(path.resolve(process.cwd(), "public/help", compQuest.starterSrc), "utf8"),
    ).project;
    const compCircuit = compProject.logicalCircuits[0]!;

    const a1 = compCircuit.circuitSymbols.find((s) => s.circuit.note.includes("@quest:in:A1"))!;
    const a0 = compCircuit.circuitSymbols.find((s) => s.circuit.note.includes("@quest:in:A0"))!;
    const b1 = compCircuit.circuitSymbols.find((s) => s.circuit.note.includes("@quest:in:B1"))!;
    const b0 = compCircuit.circuitSymbols.find((s) => s.circuit.note.includes("@quest:in:B0"))!;
    const eq = compCircuit.circuitSymbols.find((s) => s.circuit.note.includes("@quest:out:Eq"))!;

    const xnor1 = createCircuitSymbol(createGate("xor", 2, true), compCircuit.logicalCircuitId, 8, 8, "up", "sol-xnor1");
    const xnor0 = createCircuitSymbol(createGate("xor", 2, true), compCircuit.logicalCircuitId, 14, 8, "up", "sol-xnor0");
    const andEq = createCircuitSymbol(createGate("and", 2, false), compCircuit.logicalCircuitId, 20, 8, "up", "sol-and-eq");

    const solvedComp = {
      ...compCircuit,
      circuitSymbols: [...compCircuit.circuitSymbols, xnor1, xnor0, andEq],
      wires: [
        makeWire("cw1", compCircuit.logicalCircuitId, a1.jams[0]!.absolutePoint, xnor1.jams[0]!.absolutePoint),
        makeWire("cw2", compCircuit.logicalCircuitId, b1.jams[0]!.absolutePoint, xnor1.jams[1]!.absolutePoint),
        makeWire("cw3", compCircuit.logicalCircuitId, a0.jams[0]!.absolutePoint, xnor0.jams[0]!.absolutePoint),
        makeWire("cw4", compCircuit.logicalCircuitId, b0.jams[0]!.absolutePoint, xnor0.jams[1]!.absolutePoint),
        makeWire("cw5", compCircuit.logicalCircuitId, xnor1.jams[2]!.absolutePoint, andEq.jams[0]!.absolutePoint),
        makeWire("cw6", compCircuit.logicalCircuitId, xnor0.jams[2]!.absolutePoint, andEq.jams[1]!.absolutePoint),
        makeWire("cw7", compCircuit.logicalCircuitId, andEq.jams[2]!.absolutePoint, eq.jams[0]!.absolutePoint),
      ],
    };

    const compEval = evaluateQuest(solvedComp, compQuest, compProject);
    expect(compEval.passed).toBe(true);
    expect(compEval.passedCases).toBe(16);
    expect(compEval.gateCount).toBe(3);
    expect(compEval.parAchieved).toBe(true);

    // Lösbarkeit von rising-edge-detector inklusive POR-Sensor-Warmup verifizieren
    const edgeQuestPath = path.resolve(process.cwd(), "public/help/quests/rising-edge-detector.quest.json");
    const edgeQuest = validateQuestDefinition(JSON.parse(fs.readFileSync(edgeQuestPath, "utf8")));
    const edgeProject = parseProjectFileText(
      fs.readFileSync(path.resolve(process.cwd(), "public/help", edgeQuest.starterSrc), "utf8"),
    ).project;
    const edgeCircuit = edgeProject.logicalCircuits[0]!;

    const inSym = edgeCircuit.circuitSymbols.find((s) => s.circuit.note.includes("@quest:in:In"))!;
    const clkSym = edgeCircuit.circuitSymbols.find((s) => s.circuit.note.includes("@quest:in:Clk"))!;
    const pulseSym = edgeCircuit.circuitSymbols.find((s) => s.circuit.note.includes("@quest:out:Pulse"))!;
    const dffSym = edgeCircuit.circuitSymbols.find((s) => s.circuit.kind === "logicalCircuit")!;

    const dffClkJam = dffSym.jams.find((j) => j.pin.name === "CLK")!.absolutePoint;
    const dffDJam = dffSym.jams.find((j) => j.pin.name === "Data")!.absolutePoint;
    const dffNotQJam = dffSym.jams.find((j) => j.pin.name === "¬Q")!.absolutePoint;
    const andEdge = createCircuitSymbol(createGate("and", 2, false), edgeCircuit.logicalCircuitId, 24, 6, "up", "sol-edge-and");

    const solvedEdge = {
      ...edgeCircuit,
      circuitSymbols: [...edgeCircuit.circuitSymbols, andEdge],
      wires: [
        ...edgeCircuit.wires,
        makeWire("ew1", edgeCircuit.logicalCircuitId, clkSym.jams[0]!.absolutePoint, dffClkJam),
        makeWire("ew2", edgeCircuit.logicalCircuitId, inSym.jams[0]!.absolutePoint, dffDJam),
        makeWire("ew3", edgeCircuit.logicalCircuitId, inSym.jams[0]!.absolutePoint, andEdge.jams[0]!.absolutePoint),
        makeWire("ew4", edgeCircuit.logicalCircuitId, dffNotQJam, andEdge.jams[1]!.absolutePoint),
        makeWire("ew5", edgeCircuit.logicalCircuitId, andEdge.jams[2]!.absolutePoint, pulseSym.jams[0]!.absolutePoint),
      ],
    };

    const edgeEval = evaluateQuest(solvedEdge, edgeQuest, edgeProject);
    expect(edgeEval.passed).toBe(true);
    expect(edgeEval.passedCases).toBe(7);
    expect(edgeEval.gateCount).toBe(1);
    expect(edgeEval.parAchieved).toBe(true);

    // Lösbarkeit von mod3-counter (D0 = ¬Q1 & ¬Q0, D1 = Q0) verifizieren
    const mod3QuestPath = path.resolve(process.cwd(), "public/help/quests/mod3-counter.quest.json");
    const mod3Quest = validateQuestDefinition(JSON.parse(fs.readFileSync(mod3QuestPath, "utf8")));
    const mod3Project = parseProjectFileText(
      fs.readFileSync(path.resolve(process.cwd(), "public/help", mod3Quest.starterSrc), "utf8"),
    ).project;
    const mod3Circuit = mod3Project.logicalCircuits[0]!;

    const mod3Clk = mod3Circuit.circuitSymbols.find((s) => s.circuit.note.includes("@quest:in:Clk"))!;
    const dff0 = mod3Circuit.circuitSymbols.find((s) => s.circuit.kind === "logicalCircuit" && s.x === 11)!;
    const dff1 = mod3Circuit.circuitSymbols.find((s) => s.circuit.kind === "logicalCircuit" && s.x === 22)!;

    const dff0Clk = dff0.jams.find((j) => j.pin.name === "CLK")!.absolutePoint;
    const dff0D = dff0.jams.find((j) => j.pin.name === "Data")!.absolutePoint;
    const dff0Q = dff0.jams.find((j) => j.pin.name === "Q")!.absolutePoint;
    const dff0NotQ = dff0.jams.find((j) => j.pin.name === "¬Q")!.absolutePoint;

    const dff1Clk = dff1.jams.find((j) => j.pin.name === "CLK")!.absolutePoint;
    const dff1D = dff1.jams.find((j) => j.pin.name === "Data")!.absolutePoint;
    const dff1NotQ = dff1.jams.find((j) => j.pin.name === "¬Q")!.absolutePoint;

    const andMod3 = createCircuitSymbol(createGate("and", 2, false), mod3Circuit.logicalCircuitId, 10, 12, "up", "sol-mod3-and");

    const solvedMod3 = {
      ...mod3Circuit,
      circuitSymbols: [...mod3Circuit.circuitSymbols, andMod3],
      wires: [
        ...mod3Circuit.wires,
        makeWire("mw1", mod3Circuit.logicalCircuitId, mod3Clk.jams[0]!.absolutePoint, dff0Clk),
        makeWire("mw2", mod3Circuit.logicalCircuitId, mod3Clk.jams[0]!.absolutePoint, dff1Clk),
        makeWire("mw3", mod3Circuit.logicalCircuitId, dff0Q, dff1D),
        makeWire("mw4", mod3Circuit.logicalCircuitId, dff0NotQ, andMod3.jams[0]!.absolutePoint),
        makeWire("mw5", mod3Circuit.logicalCircuitId, dff1NotQ, andMod3.jams[1]!.absolutePoint),
        makeWire("mw6", mod3Circuit.logicalCircuitId, andMod3.jams[2]!.absolutePoint, dff0D),
      ],
    };

    const mod3Eval = evaluateQuest(solvedMod3, mod3Quest, mod3Project);
    expect(mod3Eval.passed).toBe(true);
    expect(mod3Eval.passedCases).toBe(7);
    expect(mod3Eval.gateCount).toBe(1);
    expect(mod3Eval.parAchieved).toBe(true);
  });
});
