import { describe, expect, it } from "vitest";

import type GridPoint from "../../types/canvas/gridPoint";
import type CircuitSymbol from "../../types/circuit/circuitSymbol";
import type LogicalCircuit from "../../types/circuit/logicalCircuit";
import type Wire from "../../types/circuit/wire";

import {
  createCircuitButton,
  createCircuitProbe,
  createCircuitSymbol,
  createDefaultLogicalCircuit,
  createEmptyCircuitProject,
  createGate,
} from "../../utils/circuitLayout";
import { serializeNativeProject } from "../../utils/storage/nativeProjectWriter";

import {
  buildQuestTestCircuit,
  countQuestGates,
  evaluateQuest,
} from "../../help/quests/questEvaluator";
import {
  loadQuestDefinition,
  loadQuestStarterProject,
  resolveQuestLocalizedText,
  validateQuestDefinition,
} from "../../help/quests/questLoader";
import {
  extractQuestMarkersFromCircuit,
  isQuestLockedSymbol,
  parseQuestMarker,
  stripQuestMarkerFromNote,
} from "../../help/quests/questMarkers";
import {
  loadQuestProgress,
  QUEST_PROGRESS_STORAGE_KEY,
  recordQuestEvaluation,
  resetQuestProgress,
} from "../../help/quests/questProgress";
import type { QuestAssetResolver, QuestDefinition } from "../../help/quests/questTypes";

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

function makeQuestButton(id: string, circuitId: string, x: number, y: number, note: string): CircuitSymbol {
  const btn = createCircuitButton(id, note, true);
  btn.note = note;
  return createCircuitSymbol(btn, circuitId, x, y, "up", `sym-${id}`);
}

function makeQuestLed(id: string, circuitId: string, x: number, y: number, note: string): CircuitSymbol {
  const led = createGate("led", 1, false);
  led.gateId = id;
  led.circuitId = id;
  led.note = note;
  return createCircuitSymbol(led, circuitId, x, y, "up", `sym-${id}`);
}

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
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
}

function buildTwoInputGateCircuit(
  gateType: "and" | "xor",
  invertedOutput: boolean,
  wired: boolean,
): LogicalCircuit {
  const circuit = createDefaultLogicalCircuit("quest-circuit", "Quest");
  const btnA = makeQuestButton("btn-a", circuit.logicalCircuitId, 2, 2, "@quest:in:A");
  const btnB = makeQuestButton("btn-b", circuit.logicalCircuitId, 2, 6, "@quest:in:B");
  const ledY = makeQuestLed("led-y", circuit.logicalCircuitId, 16, 4, "@quest:out:Y");

  if (!wired) {
    circuit.circuitSymbols = [btnA, btnB, ledY];
    return circuit;
  }

  const gate = createGate(gateType, 2, invertedOutput);
  const gateSym = createCircuitSymbol(gate, circuit.logicalCircuitId, 8, 3, "up", "sym-gate");
  circuit.circuitSymbols = [btnA, btnB, gateSym, ledY];

  const jamA = btnA.jams[0]!.absolutePoint;
  const jamB = btnB.jams[0]!.absolutePoint;
  const gateIn0 = gateSym.jams[0]!.absolutePoint;
  const gateIn1 = gateSym.jams[1]!.absolutePoint;
  const gateOut = gateSym.jams[2]!.absolutePoint;
  const ledIn = ledY.jams[0]!.absolutePoint;

  circuit.wires = [
    makeWire("w1", circuit.logicalCircuitId, jamA, gateIn0),
    makeWire("w2", circuit.logicalCircuitId, jamB, gateIn1),
    makeWire("w3", circuit.logicalCircuitId, gateOut, ledIn),
  ];

  return circuit;
}

describe("Quest Marker Parser", () => {
  it("parst @quest:in, @quest:out mit optionaler Bitbreite und @quest:lock", () => {
    expect(parseQuestMarker("@quest:in:A")).toEqual({ role: "in", name: "A" });
    expect(parseQuestMarker("Beschreibung\n  @quest:out:Result:4  ")).toEqual({
      role: "out",
      name: "Result",
      bitWidth: 4,
    });
    expect(parseQuestMarker("@quest:lock")).toEqual({ role: "lock" });
    expect(parseQuestMarker("Nur ein normaler Kommentar")).toBeNull();
    expect(parseQuestMarker("@quest:out:BadWidth:99")).toBeNull();
  });

  it("extrahiert Marker aus Schaltungen und bereinigt Notiztexte", () => {
    const circuit = buildTwoInputGateCircuit("and", false, false);
    const markers = extractQuestMarkersFromCircuit(circuit);
    expect(markers.size).toBe(3);
    expect(markers.get("sym-btn-a")).toEqual({ role: "in", name: "A" });
    expect(markers.get("sym-led-y")).toEqual({ role: "out", name: "Y" });
    expect(isQuestLockedSymbol(circuit.circuitSymbols[0]!)).toBe(true);
    expect(stripQuestMarkerFromNote("Hilfetext\n@quest:in:A\nMehr Text")).toBe("Hilfetext\nMehr Text");
  });
});

describe("Quest Evaluator", () => {
  const andQuest: QuestDefinition = {
    id: "and-quest",
    difficulty: "beginner",
    title: { de: "UND-Gatter", en: "AND Gate" },
    summary: { de: "Verbinde A und B mit einem AND.", en: "Connect A and B with an AND." },
    starterSrc: "lcweb/quests/and.lcweb",
    palette: ["and"],
    constraints: {
      allowedGates: ["and"],
      maxGates: 2,
      parGates: 1,
    },
    hints: [],
    tests: {
      mode: "combinational",
      vectors: [
        { label: "0 & 0", inputs: { A: 0, B: 0 }, expected: { Y: 0 } },
        { label: "0 & 1", inputs: { A: 0, B: 1 }, expected: { Y: 0 } },
        { label: "1 & 0", inputs: { A: 1, B: 0 }, expected: { Y: 0 } },
        { label: "1 & 1", inputs: { A: 1, B: 1 }, expected: { Y: 1 } },
      ],
    },
  };

  it("meldet unverdrahtete Ausgänge als 'unconnected' und schlägt fehl", () => {
    const starter = buildTwoInputGateCircuit("and", false, false);
    const result = evaluateQuest(starter, andQuest);
    expect(result.passed).toBe(false);
    expect(result.passedCases).toBe(0);
    expect(result.firstFailure?.actual.Y).toBe("unconnected");
  });

  it("besteht kombinatorische Vektor-Tests inklusive Par-Bewertung nach Verdrahtung", () => {
    const solved = buildTwoInputGateCircuit("and", false, true);
    const testCircuit = buildQuestTestCircuit(solved);
    expect(testCircuit.circuitSymbols.some((s) => s.circuit.kind === "pin")).toBe(true);

    const result = evaluateQuest(solved, andQuest);
    expect(result.passed).toBe(true);
    expect(result.passedCases).toBe(4);
    expect(result.totalCases).toBe(4);
    expect(result.gateCount).toBe(1);
    expect(result.parAchieved).toBe(true);
    expect(result.constraintViolations).toHaveLength(0);
  });

  it("erkennt Constraint-Verstöße (disallowedGate / forbiddenGate / maxGatesExceeded)", () => {
    const xorSolved = buildTwoInputGateCircuit("xor", false, true);
    const result = evaluateQuest(xorSolved, andQuest);
    expect(result.passed).toBe(false);
    expect(result.constraintViolations.some((v) => v.kind === "disallowedGate" && v.gateType === "xor")).toBe(true);

    const nandQuest: QuestDefinition = {
      ...andQuest,
      constraints: {
        forbiddenGates: ["xor"],
        maxGates: 0,
      },
    };
    const nandResult = evaluateQuest(xorSolved, nandQuest);
    expect(nandResult.constraintViolations.some((v) => v.kind === "forbiddenGate")).toBe(true);
    expect(nandResult.constraintViolations.some((v) => v.kind === "maxGatesExceeded")).toBe(true);
  });

  it("wertet kombinatorische Validator-Ausdrücke per ExpressionParser aus", () => {
    const xorCircuit = buildTwoInputGateCircuit("xor", false, true);
    const validatorQuest: QuestDefinition = {
      ...andQuest,
      id: "xor-validator",
      constraints: { parGates: 1 },
      tests: {
        mode: "combinational",
        validator: "Y == (A ^ B)",
      },
    };

    const passRes = evaluateQuest(xorCircuit, validatorQuest);
    expect(passRes.passed).toBe(true);
    expect(passRes.totalCases).toBe(4);

    const wrongCircuit = buildTwoInputGateCircuit("and", false, true);
    const failRes = evaluateQuest(wrongCircuit, validatorQuest);
    expect(failRes.passed).toBe(false);
    expect(failRes.firstFailure).not.toBeNull();
  });

  it("wertet sequenzielle Testschritte (SR-Latch mit NOR-Gattern) zustandsbehaftet aus", () => {
    const circuit = createDefaultLogicalCircuit("sr-latch", "SR-Latch");
    const btnR = makeQuestButton("btn-r", circuit.logicalCircuitId, 2, 2, "@quest:in:R");
    const btnS = makeQuestButton("btn-s", circuit.logicalCircuitId, 2, 10, "@quest:in:S");
    const probeQ = createCircuitProbe("probe-q", "Q", "left");
    probeQ.note = "@quest:out:Q";
    const probeQSym = createCircuitSymbol(probeQ, circuit.logicalCircuitId, 18, 3, "up", "sym-probe-q");

    const norTop = createGate("or", 2, true);
    const norBot = createGate("or", 2, true);
    const norTopSym = createCircuitSymbol(norTop, circuit.logicalCircuitId, 9, 2, "up", "sym-nor-top");
    const norBotSym = createCircuitSymbol(norBot, circuit.logicalCircuitId, 9, 9, "up", "sym-nor-bot");

    circuit.circuitSymbols = [btnR, btnS, norTopSym, norBotSym, probeQSym];
    circuit.wires = [
      makeWire("w-r", circuit.logicalCircuitId, btnR.jams[0]!.absolutePoint, norTopSym.jams[0]!.absolutePoint),
      makeWire("w-s", circuit.logicalCircuitId, btnS.jams[0]!.absolutePoint, norBotSym.jams[1]!.absolutePoint),
      makeWire("w-fb1", circuit.logicalCircuitId, norTopSym.jams[2]!.absolutePoint, norBotSym.jams[0]!.absolutePoint),
      makeWire("w-fb2", circuit.logicalCircuitId, norBotSym.jams[2]!.absolutePoint, norTopSym.jams[1]!.absolutePoint),
      makeWire("w-q", circuit.logicalCircuitId, norTopSym.jams[2]!.absolutePoint, probeQSym.jams[0]!.absolutePoint),
    ];

    const srQuest: QuestDefinition = {
      id: "sr-latch-quest",
      difficulty: "pro",
      title: { de: "SR-Latch", en: "SR Latch" },
      summary: { de: "Speichere ein Bit.", en: "Store one bit." },
      starterSrc: "lcweb/quests/sr-latch.lcweb",
      palette: ["nor"],
      hints: [],
      tests: {
        mode: "sequential",
        steps: [
          { label: "Set", inputs: { S: 1, R: 0 }, expected: { Q: 1 } },
          { label: "Hold High", inputs: { S: 0, R: 0 }, expected: { Q: 1 } },
          { label: "Reset", inputs: { S: 0, R: 1 }, expected: { Q: 0 } },
          { label: "Hold Low", inputs: { S: 0, R: 0 }, expected: { Q: 0 } },
        ],
      },
    };

    const result = evaluateQuest(circuit, srQuest);
    expect(result.passed).toBe(true);
    expect(result.passedCases).toBe(4);
    expect(result.oscillation).toBe(false);
  });
});

describe("Quest Progress & Loader", () => {
  it("speichert Fortschritt monoton in Storage und verkraftet korruptes JSON", () => {
    const storage = createMemoryStorage();
    storage.setItem(QUEST_PROGRESS_STORAGE_KEY, "{broken-json");
    expect(loadQuestProgress(storage)).toEqual({});

    const first = recordQuestEvaluation(
      {
        questId: "q1",
        passed: true,
        totalCases: 4,
        passedCases: 4,
        cases: [],
        firstFailure: null,
        gateCount: 5,
        parGates: 3,
        parAchieved: false,
        constraintViolations: [],
        oscillation: false,
      },
      storage,
    );
    expect(first.q1?.solved).toBe(true);
    expect(first.q1?.bestGateCount).toBe(5);
    expect(first.q1?.parAchieved).toBe(false);

    const second = recordQuestEvaluation(
      {
        questId: "q1",
        passed: true,
        totalCases: 4,
        passedCases: 4,
        cases: [],
        firstFailure: null,
        gateCount: 3,
        parGates: 3,
        parAchieved: true,
        constraintViolations: [],
        oscillation: false,
      },
      storage,
    );
    expect(second.q1?.bestGateCount).toBe(3);
    expect(second.q1?.parAchieved).toBe(true);

    resetQuestProgress(storage);
    expect(loadQuestProgress(storage)).toEqual({});
  });

  it("lädt Quest-Definitionen und Starter-Projekte über einen In-Memory QuestAssetResolver", async () => {
    const project = createEmptyCircuitProject("Quest Starter");
    const rawQuest = {
      id: "custom-quest",
      difficulty: "intermediate",
      title: { de: "Eigenes Quest", en: "Custom Quest" },
      summary: { de: "Kurzbeschreibung", en: "Summary" },
      starterSrc: "quests/custom/starter.lcweb",
      palette: ["and", "or"],
      hints: [{ de: "Tipp 1", en: "Hint 1" }],
      tests: {
        mode: "combinational",
        vectors: [{ inputs: { A: 1 }, expected: { Y: 1 } }],
      },
    };

    const validated = validateQuestDefinition(rawQuest);
    expect(validated.id).toBe("custom-quest");

    const resolver: QuestAssetResolver = {
      readText: async (relativePath: string) => {
        if (relativePath === "quests/custom/custom.quest.json") {
          return JSON.stringify(rawQuest);
        }
        if (relativePath === "quests/custom/starter.lcweb") {
          return serializeNativeProject(project);
        }
        throw new Error(`Missing ${relativePath}`);
      },
    };

    const loadedQuest = await loadQuestDefinition("quests/custom/custom.quest.json", resolver);
    expect(resolveQuestLocalizedText(loadedQuest.title, "de")).toBe("Eigenes Quest");

    const loadedProject = await loadQuestStarterProject(loadedQuest.starterSrc, resolver);
    expect(loadedProject.project.name).toBe("Quest Starter");
    expect(countQuestGates(loadedProject.logicalCircuits[0]!)).toBe(0);
  });
});
