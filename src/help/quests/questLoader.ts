import type CircuitProject from "../../types/circuit/circuitProject";

import { parseProjectFileText } from "../../utils/storage/projectFileUtils";

import { loadHelpCircuitProject, sanitizeSandboxCircuitSrc } from "../helpCircuitLoader";
import { isHtmlFallbackResponse } from "../helpLoader";
import { computeQuestHash } from "./questHash";
import type {
  QuestAssetResolver,
  QuestCombinationalVector,
  QuestConstraints,
  QuestDefinition,
  QuestDifficulty,
  QuestLocalizedText,
  QuestSequentialStep,
  QuestTestSuite,
} from "./questTypes";

const VALID_DIFFICULTIES = new Set<QuestDifficulty>(["beginner", "intermediate", "pro", "master"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function parseLocalizedText(raw: unknown, fieldPath: string): QuestLocalizedText {
  if (typeof raw === "string") {
    return raw;
  }
  if (!isRecord(raw)) {
    throw new Error(`Ungültiges lokalisiertes Feld '${fieldPath}' (String oder Sprach-Objekt erforderlich).`);
  }
  const entries = Object.entries(raw);
  if (entries.length === 0) {
    throw new Error(`Leeres Sprach-Objekt für '${fieldPath}'.`);
  }
  const result: Record<string, string> = {};
  for (const [langKey, val] of entries) {
    if (typeof val !== "string") {
      throw new Error(`Ungültiger Textwert für '${fieldPath}.${langKey}'.`);
    }
    const cleanKey = langKey.trim();
    if (cleanKey) {
      result[cleanKey] = val;
    }
  }
  if (Object.keys(result).length === 0) {
    throw new Error(`Leeres Sprach-Objekt für '${fieldPath}'.`);
  }
  return result;
}

export function resolveQuestLocalizedText(
  value: QuestLocalizedText | undefined,
  preferredLanguage: string,
): string {
  if (value === undefined) {
    return "";
  }
  if (typeof value === "string") {
    return value;
  }

  const normalizedPref = preferredLanguage.trim().toLowerCase();
  const basePref = normalizedPref.split(/[-_]/)[0];

  const entries = Object.entries(value);
  if (normalizedPref) {
    const exact = entries.find(([key]) => key.trim().toLowerCase() === normalizedPref);
    if (exact && exact[1] !== undefined) {
      return exact[1];
    }
  }
  if (basePref) {
    const baseMatch = entries.find(([key]) => key.trim().toLowerCase() === basePref);
    if (baseMatch && baseMatch[1] !== undefined) {
      return baseMatch[1];
    }
  }

  for (const fallbackLang of ["en", "de"]) {
    const fallback = entries.find(([key]) => key.trim().toLowerCase() === fallbackLang);
    if (fallback && fallback[1] !== undefined) {
      return fallback[1];
    }
  }

  const firstNonEmpty = entries.find(([, val]) => val.trim().length > 0);
  return firstNonEmpty ? firstNonEmpty[1] : (entries[0]?.[1] ?? "");
}

function parseNumberRecord(raw: unknown, fieldPath: string): Record<string, number> {
  if (!isRecord(raw)) {
    throw new Error(`Ungültiges Objekt '${fieldPath}'.`);
  }
  const result: Record<string, number> = {};
  for (const [key, val] of Object.entries(raw)) {
    if (typeof val !== "number" || !Number.isFinite(val)) {
      throw new Error(`Ungültiger Zahlenwert für '${fieldPath}.${key}'.`);
    }
    result[key] = val;
  }
  return result;
}

function parseStringArray(raw: unknown, fieldPath: string): string[] {
  if (!Array.isArray(raw) || raw.some((item) => typeof item !== "string")) {
    throw new Error(`Ungültiges String-Array '${fieldPath}'.`);
  }
  return [...raw];
}

function parseConstraints(raw: unknown): QuestConstraints | undefined {
  if (raw === undefined) {
    return undefined;
  }
  if (!isRecord(raw)) {
    throw new Error("Ungültiges Feld 'constraints'.");
  }
  const constraints: QuestConstraints = {};
  if (raw.allowedGates !== undefined) {
    constraints.allowedGates = parseStringArray(raw.allowedGates, "constraints.allowedGates");
  }
  if (raw.forbiddenGates !== undefined) {
    constraints.forbiddenGates = parseStringArray(raw.forbiddenGates, "constraints.forbiddenGates");
  }
  if (raw.maxGates !== undefined) {
    if (typeof raw.maxGates !== "number" || !Number.isInteger(raw.maxGates) || raw.maxGates < 0) {
      throw new Error("Ungültiges Feld 'constraints.maxGates'.");
    }
    constraints.maxGates = raw.maxGates;
  }
  if (raw.parGates !== undefined) {
    if (typeof raw.parGates !== "number" || !Number.isInteger(raw.parGates) || raw.parGates < 0) {
      throw new Error("Ungültiges Feld 'constraints.parGates'.");
    }
    constraints.parGates = raw.parGates;
  }
  return constraints;
}

function parseCombinationalVectors(raw: unknown): QuestCombinationalVector[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new Error("'tests.vectors' muss ein nicht-leeres Array sein.");
  }
  return raw.map((entry, idx) => {
    if (!isRecord(entry)) {
      throw new Error(`Ungültiger Testvektor an Index ${idx}.`);
    }
    const vec: QuestCombinationalVector = {
      inputs: parseNumberRecord(entry.inputs, `tests.vectors[${idx}].inputs`),
      expected: parseNumberRecord(entry.expected, `tests.vectors[${idx}].expected`),
    };
    if (entry.label !== undefined) {
      if (typeof entry.label !== "string") {
        throw new Error(`Ungültiges Label in 'tests.vectors[${idx}].label'.`);
      }
      vec.label = entry.label;
    }
    return vec;
  });
}

function parseSequentialSteps(raw: unknown): QuestSequentialStep[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new Error("'tests.steps' muss ein nicht-leeres Array sein.");
  }
  return raw.map((entry, idx) => {
    if (!isRecord(entry)) {
      throw new Error(`Ungültiger Sequenz-Schritt an Index ${idx}.`);
    }
    const step: QuestSequentialStep = {
      inputs: parseNumberRecord(entry.inputs, `tests.steps[${idx}].inputs`),
    };
    if (entry.label !== undefined) {
      if (typeof entry.label !== "string") {
        throw new Error(`Ungültiges Label in 'tests.steps[${idx}].label'.`);
      }
      step.label = entry.label;
    }
    if (entry.clock !== undefined) {
      if (typeof entry.clock !== "string" || !entry.clock.trim()) {
        throw new Error(`Ungültiger Takt-Pin in 'tests.steps[${idx}].clock'.`);
      }
      step.clock = entry.clock.trim();
    }
    if (entry.ticks !== undefined) {
      if (typeof entry.ticks !== "number" || !Number.isInteger(entry.ticks) || entry.ticks < 1) {
        throw new Error(`Ungültige Taktanzahl in 'tests.steps[${idx}].ticks'.`);
      }
      step.ticks = entry.ticks;
    }
    if (entry.expected !== undefined) {
      step.expected = parseNumberRecord(entry.expected, `tests.steps[${idx}].expected`);
    }
    return step;
  });
}

function parseTests(raw: unknown): QuestTestSuite {
  if (!isRecord(raw) || typeof raw.mode !== "string") {
    throw new Error("Ungültiges Feld 'tests'.");
  }
  if (raw.mode === "combinational") {
    if (typeof raw.validator === "string" && raw.validator.trim().length > 0) {
      const suite: QuestTestSuite = {
        mode: "combinational",
        validator: raw.validator,
      };
      if (raw.maxRows !== undefined) {
        if (typeof raw.maxRows !== "number" || !Number.isInteger(raw.maxRows) || raw.maxRows < 1) {
          throw new Error("Ungültiges Feld 'tests.maxRows'.");
        }
        suite.maxRows = raw.maxRows;
      }
      return suite;
    }
    return {
      mode: "combinational",
      vectors: parseCombinationalVectors(raw.vectors),
    };
  }
  if (raw.mode === "sequential") {
    return {
      mode: "sequential",
      steps: parseSequentialSteps(raw.steps),
    };
  }
  throw new Error(`Unbekannter Testmodus '${raw.mode}'.`);
}

export function validateQuestDefinition(raw: unknown): QuestDefinition {
  if (!isRecord(raw)) {
    throw new Error("Quest-Definition muss ein JSON-Objekt sein.");
  }
  if (typeof raw.id !== "string" || !raw.id.trim()) {
    throw new Error("Quest-Definition benötigt eine gültige 'id'.");
  }
  if (typeof raw.difficulty !== "string" || !VALID_DIFFICULTIES.has(raw.difficulty as QuestDifficulty)) {
    throw new Error(`Ungültige Schwierigkeitsstufe '${String(raw.difficulty)}'.`);
  }
  if (typeof raw.starterSrc !== "string" || !raw.starterSrc.trim()) {
    throw new Error("Quest-Definition benötigt 'starterSrc'.");
  }

  const hintsRaw = raw.hints ?? [];
  if (!Array.isArray(hintsRaw)) {
    throw new Error("Ungültiges Feld 'hints'.");
  }

  const quest: QuestDefinition = {
    id: raw.id.trim(),
    difficulty: raw.difficulty as QuestDifficulty,
    title: parseLocalizedText(raw.title, "title"),
    summary: parseLocalizedText(raw.summary, "summary"),
    starterSrc: sanitizeSandboxCircuitSrc(raw.starterSrc),
    palette: raw.palette === undefined ? [] : parseStringArray(raw.palette, "palette"),
    constraints: parseConstraints(raw.constraints),
    hints: hintsRaw.map((hint, idx) => parseLocalizedText(hint, `hints[${idx}]`)),
    tests: parseTests(raw.tests),
  };

  if (typeof raw.circuitId === "string" && raw.circuitId.trim()) {
    quest.circuitId = raw.circuitId.trim();
  }

  return quest;
}

export type LoadedQuestBundle = {
  quest: QuestDefinition;
  questJsonText: string;
  starterCircuitText: string;
  starterProject: CircuitProject;
  questHash: string;
};

async function readQuestTextAsset(
  relativePath: string,
  notFoundLabel: string,
  resolver?: QuestAssetResolver,
): Promise<string> {
  const cleanPath = sanitizeSandboxCircuitSrc(relativePath);
  if (!cleanPath) {
    throw new Error(`Ungültiger Pfad: ${relativePath}`);
  }

  if (resolver) {
    return resolver.readText(cleanPath);
  }

  const response = await fetch(`./help/${cleanPath}`);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const text = await response.text();
  if (isHtmlFallbackResponse(response, text)) {
    throw new Error(`${notFoundLabel}: ${cleanPath}`);
  }
  return text;
}

export async function loadQuestBundle(
  questPath: string,
  resolver?: QuestAssetResolver,
): Promise<LoadedQuestBundle> {
  const cleanQuestPath = sanitizeSandboxCircuitSrc(questPath);
  if (!cleanQuestPath) {
    throw new Error("Ungültiger Quest-Pfad.");
  }

  const questJsonText = await readQuestTextAsset(cleanQuestPath, "Quest-Datei nicht gefunden", resolver);
  const parsed: unknown = JSON.parse(questJsonText);
  const quest = validateQuestDefinition(parsed);

  const starterCircuitText = await readQuestTextAsset(
    quest.starterSrc,
    "Starter-Schaltung nicht gefunden",
    resolver,
  );
  const starterProject = parseProjectFileText(starterCircuitText).project;
  const questHash = computeQuestHash({
    questJsonText,
    starterCircuitText,
  });

  return {
    quest,
    questJsonText,
    starterCircuitText,
    starterProject,
    questHash,
  };
}

export async function loadQuestDefinition(
  questPath: string,
  resolver?: QuestAssetResolver,
): Promise<QuestDefinition> {
  const cleanPath = sanitizeSandboxCircuitSrc(questPath);
  if (!cleanPath) {
    throw new Error("Ungültiger Quest-Pfad.");
  }

  let jsonText: string;
  if (resolver) {
    jsonText = await resolver.readText(cleanPath);
  } else {
    const response = await fetch(`./help/${cleanPath}`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    jsonText = await response.text();
    if (isHtmlFallbackResponse(response, jsonText)) {
      throw new Error(`Quest-Datei nicht gefunden: ${cleanPath}`);
    }
  }

  const parsed: unknown = JSON.parse(jsonText);
  return validateQuestDefinition(parsed);
}

export async function loadQuestStarterProject(
  starterSrc: string,
  resolver?: QuestAssetResolver,
): Promise<CircuitProject> {
  const cleanPath = sanitizeSandboxCircuitSrc(starterSrc);
  if (!cleanPath) {
    throw new Error("Ungültiger Pfad zur Starter-Schaltung.");
  }

  if (resolver) {
    const text = await resolver.readText(cleanPath);
    return parseProjectFileText(text).project;
  }

  return loadHelpCircuitProject(cleanPath);
}
