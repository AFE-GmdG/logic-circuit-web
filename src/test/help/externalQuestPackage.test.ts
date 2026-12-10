import zlib from "node:zlib";

import { afterEach, describe, expect, it, vi } from "vitest";

import { readZipArchive, readZipTextEntries } from "../../utils/zipReader";

import {
  buildExternalQuestHelpUrl,
  createExternalQuestAssetResolver,
  loadExternalQuestPackage,
  parseExternalQuestFiles,
  storeExternalQuestPackage,
} from "../../help/quests/externalQuestPackage";
import { computePackageHash, computeQuestHash, sha256Hex } from "../../help/quests/questHash";
import { resolveQuestLocalizedText } from "../../help/quests/questLoader";

function createTestZip(entries: Array<{ name: string; content: string; deflate?: boolean }>): Uint8Array {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const rawBytes = encoder.encode(entry.content);
    const useDeflate = Boolean(entry.deflate);
    const payload = useDeflate ? new Uint8Array(zlib.deflateRawSync(rawBytes)) : rawBytes;
    const method = useDeflate ? 8 : 0;

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, method, true);
    lv.setUint32(18, payload.length, true);
    lv.setUint32(22, rawBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    localHeader.set(nameBytes, 30);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, method, true);
    cv.setUint32(20, payload.length, true);
    cv.setUint32(24, rawBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    localParts.push(localHeader, payload);
    centralParts.push(centralHeader);
    offset += localHeader.length + payload.length;
  }

  const centralSize = centralParts.reduce((acc, part) => acc + part.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);

  const allParts = [...localParts, ...centralParts, eocd];
  const totalSize = allParts.reduce((acc, part) => acc + part.length, 0);
  const output = new Uint8Array(totalSize);
  let cursor = 0;
  for (const part of allParts) {
    output.set(part, cursor);
    cursor += part.length;
  }
  return output;
}

const MINIMAL_LCWEB = JSON.stringify({
  format: "logic-circuit-web-project",
  schemaVersion: 1,
  appVersion: "1.4.0",
  project: {
    projectId: "default-project",
    name: "Quest Starter",
    note: "",
    zoom: 1,
    frequency: 5,
    isMaximumSpeed: false,
    logicalCircuitId: "main",
    startupCircuitId: null,
    categoryTextNoteCollapsed: false,
    categoryInputOutputCollapsed: false,
    categoryPrimitivesCollapsed: false,
  },
  collapsedCategories: [],
  logicalCircuits: [
    {
      logicalCircuitId: "main",
      name: "Main",
      notation: "ansi",
      note: "",
      category: "",
      circuitShape: "rectangular",
      showLabelAbove: false,
      displayMargin: "none",
      validators: "",
      exportToHDL: true,
      pins: [],
      elements: [],
      wires: [],
      textNotes: [],
    },
  ],
});

function createMinimalQuestJson(id: string, starterSrc = `${id}.lcweb`): string {
  return JSON.stringify({
    id,
    difficulty: "beginner",
    title: { de: `Quest ${id}`, en: `Quest ${id}` },
    summary: { de: "Kurzbeschreibung", en: "Short summary" },
    starterSrc,
    palette: ["and", "or", "not"],
    hints: [{ de: "Tipp", en: "Hint" }],
    tests: {
      mode: "combinational",
      vectors: [{ inputs: { A: 1 }, expected: { Y: 1 } }],
    },
  });
}

describe("Quest Hashing (T-133 / T-134 Prep)", () => {
  it("computes standard SHA-256 digests deterministically", () => {
    expect(sha256Hex("abc")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
  });

  it("normalizes line endings for computeQuestHash and detects changes", () => {
    const hashLf = computeQuestHash({
      questJsonText: "{\n  \"id\": \"q1\"\n}",
      starterCircuitText: "{\n  \"a\": 1\n}",
      markdownText: "# Title\n",
    });
    const hashCrlf = computeQuestHash({
      questJsonText: "{\r\n  \"id\": \"q1\"\r\n}",
      starterCircuitText: "{\r\n  \"a\": 1\r\n}",
      markdownText: "# Title\r\n",
    });
    const hashModified = computeQuestHash({
      questJsonText: "{\n  \"id\": \"q1\"\n}",
      starterCircuitText: "{\n  \"a\": 2\n}",
      markdownText: "# Title\n",
    });

    expect(hashLf).toBe(hashCrlf);
    expect(hashLf).not.toBe(hashModified);
  });

  it("computes order-independent package hashes", () => {
    const h1 = computePackageHash([
      { path: "a/q1.quest.json", questHash: "111" },
      { path: "b/q2.quest.json", questHash: "222" },
    ]);
    const h2 = computePackageHash([
      { path: "./b/q2.quest.json", questHash: "222" },
      { path: "a/q1.quest.json", questHash: "111" },
    ]);
    expect(h1).toBe(h2);
  });
});

describe("ZIP Reader (T-133)", () => {
  it("reads STORE and DEFLATE entries while ignoring __MACOSX metadata", async () => {
    const zipBytes = createTestZip([
      { name: "pack/q1.quest.json", content: "{\"id\":\"q1\"}", deflate: false },
      { name: "pack/q1.lcweb", content: MINIMAL_LCWEB, deflate: true },
      { name: "__MACOSX/pack/._q1.lcweb", content: "junk", deflate: false },
    ]);

    const rawEntries = await readZipArchive(zipBytes);
    expect(rawEntries.size).toBe(2);

    const textEntries = await readZipTextEntries(zipBytes);
    expect(textEntries.get("pack/q1.quest.json")).toBe("{\"id\":\"q1\"}");
    expect(textEntries.get("pack/q1.lcweb")).toBe(MINIMAL_LCWEB);
    expect(textEntries.has("__MACOSX/pack/._q1.lcweb")).toBe(false);
  });

  it("rejects corrupted or non-zip payloads", async () => {
    await expect(readZipArchive(new Uint8Array([1, 2, 3, 4]))).rejects.toThrow();
  });
});

describe("External Quest Package Parser & Handoff (T-133)", () => {
  it("parses a single-quest folder with markdown and resolves assets", async () => {
    const result = parseExternalQuestFiles({
      "demo/demo.quest.json": createMinimalQuestJson("demo"),
      "demo/demo.lcweb": MINIMAL_LCWEB,
      "demo/demo.md": "# Demo\n\n```circuit-quest\nquest: wrong-path.quest.json\n```\n",
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.pkg.quests).toHaveLength(1);
    expect(result.pkg.defaultDocPath).toBe("external/demo");
    expect(result.pkg.quests[0].markdownByLang.de).toContain("quest: demo.quest.json");
    expect(result.pkg.packageHash).toHaveLength(64);

    const resolver = createExternalQuestAssetResolver(result.pkg.files);
    await expect(resolver.readText("demo.lcweb")).resolves.toBe(MINIMAL_LCWEB);
  });

  it("generates fallback markdown when no .md file is included", () => {
    const result = parseExternalQuestFiles({
      "solo.quest.json": createMinimalQuestJson("solo"),
      "solo.lcweb": MINIMAL_LCWEB,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    const md = result.pkg.quests[0].markdownByLang.de ?? "";
    expect(md).toContain("```circuit-quest");
    expect(md).toContain("quest: solo.quest.json");
    expect(md).toContain("<details>");
  });

  it("parses a multi-quest pack with wrapper folder and quests-pack.json", () => {
    const result = parseExternalQuestFiles({
      "worksheet/quests-pack.json": JSON.stringify({
        title: { de: "Blatt 1", en: "Sheet 1" },
        quests: ["02/q2.quest.json", "01/q1.quest.json"],
      }),
      "worksheet/01/q1.quest.json": createMinimalQuestJson("q1", "q1.lcweb"),
      "worksheet/01/q1.lcweb": MINIMAL_LCWEB,
      "worksheet/02/q2.quest.json": createMinimalQuestJson("q2", "q2.lcweb"),
      "worksheet/02/q2.lcweb": MINIMAL_LCWEB,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.pkg.defaultDocPath).toBe("external/overview");
    expect(result.pkg.quests.map((q) => q.id)).toEqual(["q2", "q1"]);
    expect(result.pkg.overviewMarkdown?.de).toContain("```quest-overview");
    expect(result.pkg.manifest.tree[0].children).toHaveLength(3);
  });

  it("reports clear validation errors for missing starter circuits or invalid files", () => {
    const missingStarter = parseExternalQuestFiles({
      "broken.quest.json": createMinimalQuestJson("broken", "missing.lcweb"),
    });
    expect(missingStarter.ok).toBe(false);
    if (!missingStarter.ok) {
      expect(missingStarter.errors.join("\n")).toContain("missing.lcweb");
    }

    const empty = parseExternalQuestFiles({});
    expect(empty.ok).toBe(false);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("stores and loads external quest packages via localStorage fallback", async () => {
    const map = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => map.get(key) ?? null,
      setItem: (key: string, val: string) => {
        map.set(key, val);
      },
      removeItem: (key: string) => {
        map.delete(key);
      },
    });

    const parsed = parseExternalQuestFiles({
      "demo.quest.json": createMinimalQuestJson("demo"),
      "demo.lcweb": MINIMAL_LCWEB,
    });
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) {
      return;
    }

    const token = await storeExternalQuestPackage(parsed.pkg);
    expect(token).toBeTruthy();

    const url = buildExternalQuestHelpUrl(token as string, "de");
    expect(url).toContain("?externalQuest=");
    expect(url).toContain("#/de");

    const loaded = await loadExternalQuestPackage(token as string);
    expect(loaded?.packageHash).toBe(parsed.pkg.packageHash);
    expect(loaded?.quests[0].id).toBe("demo");
  });

  it("supports plain strings and arbitrary language keys for title, summary, and hints", () => {
    const customQuestJson = JSON.stringify({
      id: "french-or-chinese",
      difficulty: "beginner",
      title: "Additionneur 1 bit",
      summary: { fr: "Construire un demi-additionneur", zh: "构建半加器" },
      starterSrc: "q.lcweb",
      palette: ["xor", "and"],
      hints: ["Indice simple", { zh: "使用异或门和与门" }],
      tests: {
        mode: "combinational",
        vectors: [{ inputs: { A: 1 }, expected: { Y: 1 } }],
      },
    });

    const parsed = parseExternalQuestFiles({
      "quests-pack.json": JSON.stringify({ title: "Feuille d'exercices" }),
      "q.quest.json": customQuestJson,
      "q.lcweb": MINIMAL_LCWEB,
    });

    expect(parsed.ok).toBe(true);
    if (!parsed.ok) {
      return;
    }

    const quest = parsed.pkg.quests[0].quest;
    expect(resolveQuestLocalizedText(quest.title, "fr")).toBe("Additionneur 1 bit");
    expect(resolveQuestLocalizedText(quest.summary, "zh")).toBe("构建半加器");
    expect(resolveQuestLocalizedText(quest.summary, "de")).toBe("Construire un demi-additionneur");
    expect(resolveQuestLocalizedText(quest.hints[0], "en")).toBe("Indice simple");
    expect(resolveQuestLocalizedText(quest.hints[1], "de")).toBe("使用异或门和与门");
    expect(parsed.pkg.quests[0].markdownByLang.de).toContain("# Additionneur 1 bit");
  });
});
