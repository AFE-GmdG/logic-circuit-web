import { describe, expect, it } from "vitest";

import {
  createCircuitButton,
  createCircuitSymbol,
  createDefaultLogicalCircuit,
  createEmptyCircuitProject,
  createGate,
} from "../../utils/circuitLayout";
import { serializeNativeProject } from "../../utils/storage/nativeProjectWriter";
import { readZipArchive, readZipTextEntries } from "../../utils/zipReader";
import { computeCrc32, createZipArchive } from "../../utils/zipWriter";

import { parseExternalQuestFiles } from "../../help/quests/externalQuestPackage";
import { computePackageHash, computeQuestHash } from "../../help/quests/questHash";
import { loadQuestProgress } from "../../help/quests/questProgress";
import {
  applySubmissionToLocalWorkState,
  evaluateSubmissionSession,
  exportQuestSubmissionZip,
  importQuestSubmissionZip,
  QUEST_SUBMISSION_MANIFEST_FILE,
  type QuestSubmissionDescriptor,
} from "../../help/quests/questSubmissionArchive";
import type { QuestDefinition } from "../../help/quests/questTypes";
import {
  clearAllQuestWorkStates,
  deleteQuestWorkState,
  deleteQuestWorkStates,
  getQuestWorkState,
  loadQuestWorkStates,
  QUEST_WORKSTATE_STORAGE_KEY,
  saveQuestWorkState,
} from "../../help/quests/questWorkState";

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
      return store.has(key) ? store.get(key)! : null;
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

function buildWireProject(withWire: boolean, name = "Starter"): string {
  const project = createEmptyCircuitProject(name);
  const circuit = createDefaultLogicalCircuit("main", "Main");
  const btn = createCircuitButton("btn-a", "@quest:in:A", true);
  btn.note = "@quest:in:A";
  const btnSym = createCircuitSymbol(btn, "main", 10, 10, "up", "sym-btn-a");

  const led = createGate("led", 1, false);
  led.gateId = "led-y";
  led.circuitId = "led-y";
  led.note = "@quest:out:Y";
  const ledSym = createCircuitSymbol(led, "main", 20, 10, "up", "sym-led-y");

  circuit.circuitSymbols = [btnSym, ledSym];
  if (withWire) {
    const p1 = btnSym.jams[0]!.absolutePoint;
    const p2 = ledSym.jams[0]!.absolutePoint;
    circuit.wires = [
      {
        wireId: "w1",
        logicalCircuitId: "main",
        x1: p1.x,
        y1: p1.y,
        x2: p2.x,
        y2: p2.y,
        point1: p1,
        point2: p2,
      },
    ];
  }
  project.logicalCircuits = [circuit];
  project.project.logicalCircuitId = "main";
  return serializeNativeProject(project);
}

function createMinimalStarterLcweb(name = "Starter"): string {
  return buildWireProject(false, name);
}

function createSolvedWireLcweb(): string {
  return buildWireProject(true, "Solved");
}

function createWireQuestDefinition(id = "wire-quest"): QuestDefinition {
  return {
    id,
    difficulty: "beginner",
    title: { de: "Draht-Quest", en: "Wire Quest" },
    summary: { de: "Verbinde A mit Y", en: "Connect A to Y" },
    starterSrc: `${id}.lcweb`,
    palette: ["andGate"],
    hints: [],
    tests: {
      mode: "combinational",
      vectors: [
        { inputs: { A: 0 }, expected: { Y: 0 } },
        { inputs: { A: 1 }, expected: { Y: 1 } },
      ],
    },
  };
}

describe("zipWriter", () => {
  it("computes standard IEEE 802.3 CRC32", () => {
    const bytes = new TextEncoder().encode("123456789");
    expect(computeCrc32(bytes)).toBe(0xcbf43926);
  });

  it("roundtrips STORE and DEFLATE entries with zipReader including UTF-8 names", async () => {
    const repeatedText = "LogicCircuitWeb-Quest-Data-".repeat(25);
    const entries = [
      { path: "submission.json", content: JSON.stringify({ ok: true, count: 2 }), compress: false },
      { path: "solutions/übung-1.lcweb", content: repeatedText, compress: true },
      { path: "./solutions/binary.bin", content: new Uint8Array([1, 2, 3, 255]), compress: false },
    ];

    const archive = await createZipArchive(entries);
    const binaryMap = await readZipArchive(archive);
    expect(Array.from(binaryMap.get("solutions/binary.bin") ?? [])).toEqual([1, 2, 3, 255]);

    const textMap = await readZipTextEntries(archive);
    expect(textMap.get("submission.json")).toBe(JSON.stringify({ ok: true, count: 2 }));
    expect(textMap.get("solutions/übung-1.lcweb")).toBe(repeatedText);
  });
});

describe("questWorkState", () => {
  it("saves, loads, and deletes workstates per questHash", () => {
    const storage = createMemoryStorage();
    saveQuestWorkState(
      { questHash: "hash-a", questId: "q1", circuitText: "{\"a\":1}", updatedAt: "2026-01-01T00:00:00.000Z" },
      storage,
    );
    saveQuestWorkState(
      { questHash: "hash-b", questId: "q2", circuitText: "{\"b\":2}", updatedAt: "2026-01-01T00:00:00.000Z" },
      storage,
    );

    expect(getQuestWorkState("hash-a", storage)?.circuitText).toBe("{\"a\":1}");
    expect(Object.keys(loadQuestWorkStates(storage))).toEqual(["hash-a", "hash-b"]);

    deleteQuestWorkState("hash-a", storage);
    expect(getQuestWorkState("hash-a", storage)).toBeNull();
    expect(getQuestWorkState("hash-b", storage)?.questId).toBe("q2");

    deleteQuestWorkStates(["hash-b"], storage);
    expect(loadQuestWorkStates(storage)).toEqual({});

    saveQuestWorkState({ questHash: "hash-c", questId: "q3", circuitText: "{}" }, storage);
    clearAllQuestWorkStates(storage);
    expect(loadQuestWorkStates(storage)).toEqual({});
  });

  it("handles corrupt JSON and storage quota errors defensively", () => {
    const storage = createMemoryStorage();
    storage.setItem(QUEST_WORKSTATE_STORAGE_KEY, "{not-valid-json");
    expect(loadQuestWorkStates(storage)).toEqual({});

    const throwingStorage: Storage = {
      ...createMemoryStorage(),
      setItem() {
        throw new Error("QuotaExceededError");
      },
    };
    expect(() => {
      saveQuestWorkState({ questHash: "h1", questId: "q1", circuitText: "{}" }, throwingStorage);
    }).not.toThrow();
  });
});

describe("language-independent questHash", () => {
  it("produces identical questHash and packageHash regardless of DE/EN markdown", () => {
    const questJson = JSON.stringify(createWireQuestDefinition("q1"));
    const starter = createMinimalStarterLcweb();

    const packA = parseExternalQuestFiles({
      "q1.quest.json": questJson,
      "q1.lcweb": starter,
      "de/q1.md": "# Deutsch\n```circuit-quest\nquest: q1.quest.json\n```",
    });
    const packB = parseExternalQuestFiles({
      "q1.quest.json": questJson,
      "q1.lcweb": starter,
      "en/q1.md": "# English\n```circuit-quest\nquest: q1.quest.json\n```",
    });

    expect(packA.ok && packB.ok).toBe(true);
    if (packA.ok && packB.ok) {
      expect(packA.pkg.quests[0].questHash).toBe(packB.pkg.quests[0].questHash);
      expect(packA.pkg.packageHash).toBe(packB.pkg.packageHash);
    }
  });
});

describe("questSubmissionArchive", () => {
  function buildTestDescriptors(): {
    descriptors: QuestSubmissionDescriptor[];
    packageHash: string;
  } {
    const quest1 = createWireQuestDefinition("q1");
    const quest1Json = JSON.stringify(quest1);
    const starter1 = createMinimalStarterLcweb("Q1");
    const hash1 = computeQuestHash({ questJsonText: quest1Json, starterCircuitText: starter1 });

    const quest2 = createWireQuestDefinition("q2");
    const quest2Json = JSON.stringify(quest2);
    const starter2 = createMinimalStarterLcweb("Q2");
    const hash2 = computeQuestHash({ questJsonText: quest2Json, starterCircuitText: starter2 });

    const descriptors: QuestSubmissionDescriptor[] = [
      {
        questId: "q1",
        questPath: "quests/q1.quest.json",
        docPath: "quests/q1",
        questHash: hash1,
        quest: quest1,
        starterCircuitText: starter1,
      },
      {
        questId: "q2",
        questPath: "quests/q2.quest.json",
        docPath: "quests/q2",
        questHash: hash2,
        quest: quest2,
        starterCircuitText: starter2,
      },
    ];

    const packageHash = computePackageHash(
      descriptors.map((d) => ({ path: d.questPath, questHash: d.questHash })),
    );

    return { descriptors, packageHash };
  }

  it("exports only submission.json and edited .lcweb files without task definitions", async () => {
    const { descriptors, packageHash } = buildTestDescriptors();
    const storage = createMemoryStorage();
    const solvedCircuit = createSolvedWireLcweb();

    saveQuestWorkState(
      { questHash: descriptors[0].questHash, questId: "q1", circuitText: solvedCircuit },
      storage,
    );

    const exported = await exportQuestSubmissionZip({
      descriptors,
      packageHash,
      packageTitle: "Demo Pack",
      authorName: "Ada Lovelace",
      comment: "Übung 1",
      workStates: loadQuestWorkStates(storage),
      progress: loadQuestProgress(storage),
    });

    expect(exported.exportedCount).toBe(1);
    expect(exported.fileName).toBe("ada-lovelace-demo-pack-solutions.zip");

    const entries = await readZipTextEntries(exported.bytes);
    const entryNames = Array.from(entries.keys());
    expect(entryNames).toContain(QUEST_SUBMISSION_MANIFEST_FILE);
    expect(entryNames).toContain("solutions/q1.lcweb");
    expect(entryNames.some((name) => name.endsWith(".quest.json") || name.endsWith(".md"))).toBe(false);
    expect(entryNames).not.toContain("solutions/q2.lcweb");
  });

  it("verifies hashes on import and keeps localStorage untouched in review mode", async () => {
    const { descriptors, packageHash } = buildTestDescriptors();
    const studentStorage = createMemoryStorage();
    const teacherStorage = createMemoryStorage();

    saveQuestWorkState(
      { questHash: descriptors[0].questHash, questId: "q1", circuitText: createSolvedWireLcweb() },
      studentStorage,
    );

    const exported = await exportQuestSubmissionZip({
      descriptors,
      packageHash,
      authorName: "Student A",
      workStates: loadQuestWorkStates(studentStorage),
      progress: loadQuestProgress(studentStorage),
    });

    const imported = await importQuestSubmissionZip({
      data: exported.bytes,
      fileName: exported.fileName,
      descriptors,
      expectedPackageHash: packageHash,
    });

    expect(imported.ok).toBe(true);
    if (!imported.ok) {
      return;
    }

    expect(imported.session.packageHashMatch).toBe(true);
    expect(imported.session.warnings).toEqual([]);
    expect(imported.session.entriesByQuestId.q1.status).toBe("verified");
    expect(imported.session.entriesByQuestId.q2.status).toBe("missing_submission");

    const evaluated = evaluateSubmissionSession(imported.session, descriptors);
    expect(evaluated.evaluationsByQuestId.q1.passed).toBe(true);
    expect(loadQuestWorkStates(teacherStorage)).toEqual({});
    expect(loadQuestProgress(teacherStorage)).toEqual({});

    const applied = applySubmissionToLocalWorkState(evaluated, descriptors, { storage: teacherStorage });
    expect(applied).toEqual({ importedCount: 1, skippedCount: 0 });
    expect(getQuestWorkState(descriptors[0].questHash, teacherStorage)?.questId).toBe("q1");
    expect(loadQuestProgress(teacherStorage).q1?.solved).toBe(true);
  });

  it("detects packageHash tampering, questHash mismatch, and forged solved flags", async () => {
    const { descriptors, packageHash } = buildTestDescriptors();

    const forgedManifest = {
      format: "logic-circuit-web-quest-submission",
      version: 1,
      packageHash: "0000000000000000",
      createdAt: "2026-01-01T00:00:00.000Z",
      quests: [
        {
          questId: "q1",
          questPath: "quests/q1.quest.json",
          questHash: "tampered-quest-hash",
          file: "solutions/q1.lcweb",
          solved: true,
          gateCount: 0,
          parAchieved: true,
          updatedAt: "2026-01-01T00:00:00.000Z",
        },
        {
          questId: "q2",
          questPath: "quests/q2.quest.json",
          questHash: descriptors[1].questHash,
          file: "solutions/q2.lcweb",
          solved: true,
          gateCount: 0,
          parAchieved: false,
          updatedAt: "2026-01-01T00:00:00.000Z",
        },
      ],
    };

    const tamperedZip = await createZipArchive([
      { path: QUEST_SUBMISSION_MANIFEST_FILE, content: JSON.stringify(forgedManifest) },
      { path: "solutions/q1.lcweb", content: createMinimalStarterLcweb("Unsolved") },
      { path: "solutions/q2.lcweb", content: "{corrupt-lcweb" },
    ]);

    const imported = await importQuestSubmissionZip({
      data: tamperedZip,
      fileName: "tampered.zip",
      descriptors,
      expectedPackageHash: packageHash,
    });

    expect(imported.ok).toBe(true);
    if (!imported.ok) {
      return;
    }

    expect(imported.session.packageHashMatch).toBe(false);
    expect(imported.session.entriesByQuestId.q1.status).toBe("hash_mismatch");
    expect(imported.session.entriesByQuestId.q2.status).toBe("invalid_circuit");

    const evaluated = evaluateSubmissionSession(imported.session, descriptors);
    expect(evaluated.evaluationsByQuestId.q1.passed).toBe(false);
    expect(evaluated.warnings.some((w) => w.includes("Status-Abweichung"))).toBe(true);

    const targetStorage = createMemoryStorage();
    const applied = applySubmissionToLocalWorkState(evaluated, descriptors, { storage: targetStorage });
    expect(applied).toEqual({ importedCount: 0, skippedCount: 2 });
    expect(loadQuestWorkStates(targetStorage)).toEqual({});
  });
});
