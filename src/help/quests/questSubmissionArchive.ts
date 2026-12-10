import type CircuitProject from "../../types/circuit/circuitProject";
import type LogicalCircuit from "../../types/circuit/logicalCircuit";

import { parseProjectFileText } from "../../utils/storage/projectFileUtils";
import { readZipTextEntries } from "../../utils/zipReader";
import { createZipArchive, type ZipWriteEntry } from "../../utils/zipWriter";

import { resolveInitialCircuitId } from "../helpCircuitLoader";
import { evaluateQuest } from "./questEvaluator";
import { loadQuestProgress, recordQuestEvaluation } from "./questProgress";
import type {
  QuestDefinition,
  QuestEvaluationResult,
  QuestProgressMap,
} from "./questTypes";
import {
  loadQuestWorkStates,
  saveQuestWorkState,
  type QuestWorkStateMap,
} from "./questWorkState";

export const QUEST_SUBMISSION_FORMAT = "logic-circuit-web-quest-submission";
export const QUEST_SUBMISSION_VERSION = 1;
export const QUEST_SUBMISSION_MANIFEST_FILE = "submission.json";

export type QuestSubmissionQuestMeta = {
  questId: string;
  questPath: string;
  questHash: string;
  file: string;
  solved: boolean;
  gateCount: number | null;
  parAchieved: boolean;
  updatedAt: string;
};

export type QuestSubmissionManifest = {
  format: typeof QUEST_SUBMISSION_FORMAT;
  version: typeof QUEST_SUBMISSION_VERSION;
  packageHash: string;
  packageTitle?: string;
  createdAt: string;
  authorName?: string;
  comment?: string;
  quests: QuestSubmissionQuestMeta[];
};

export type QuestSubmissionDescriptor = {
  questId: string;
  questPath: string;
  docPath: string;
  questHash: string;
  quest: QuestDefinition;
  starterCircuitText: string;
};

export type QuestSubmissionVerificationStatus =
  | "verified"
  | "hash_mismatch"
  | "missing_submission"
  | "invalid_circuit"
  | "unknown_quest";

export type ImportedSubmissionQuestEntry = {
  questId: string;
  questPath: string;
  docPath?: string;
  expectedQuestHash?: string;
  submittedQuestHash?: string;
  status: QuestSubmissionVerificationStatus;
  circuitText?: string;
  project?: CircuitProject;
  claimedSolved?: boolean;
  claimedGateCount?: number | null;
  claimedParAchieved?: boolean;
  error?: string;
};

export type QuestSubmissionReviewSession = {
  id: string;
  fileName: string;
  packageHash: string;
  expectedPackageHash: string;
  packageHashMatch: boolean;
  authorName?: string;
  comment?: string;
  createdAt: string;
  entries: ImportedSubmissionQuestEntry[];
  entriesByQuestHash: Record<string, ImportedSubmissionQuestEntry>;
  entriesByQuestId: Record<string, ImportedSubmissionQuestEntry>;
  evaluationsByQuestId: Record<string, QuestEvaluationResult>;
  warnings: string[];
};

function sanitizeFileSlug(raw: string, fallback: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || fallback;
}

function createSessionId(): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
  } catch {
    // Fallback
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function normalizeZipPath(rawPath: string): string {
  return rawPath.trim().replace(/\\/g, "/").replace(/^\.\//, "");
}

function findZipEntryText(entries: ReadonlyMap<string, string>, filePath: string): string | undefined {
  const normalized = normalizeZipPath(filePath);
  const direct = entries.get(normalized);
  if (direct !== undefined) {
    return direct;
  }
  const lower = normalized.toLowerCase();
  for (const [key, val] of entries.entries()) {
    if (normalizeZipPath(key).toLowerCase() === lower) {
      return val;
    }
  }
  return undefined;
}

function resolveTargetCircuit(
  project: CircuitProject,
  preferredCircuitId?: string,
): LogicalCircuit | null {
  const resolvedId = resolveInitialCircuitId(project, preferredCircuitId);
  if (resolvedId) {
    const match = project.logicalCircuits.find((c) => c.logicalCircuitId === resolvedId);
    if (match) {
      return match;
    }
  }
  return project.logicalCircuits[0] ?? null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function parseSubmissionManifest(rawText: string): QuestSubmissionManifest {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    throw new Error(`Ungültiges JSON in '${QUEST_SUBMISSION_MANIFEST_FILE}': ${msg}`);
  }

  if (!isRecord(parsed)) {
    throw new Error(`'${QUEST_SUBMISSION_MANIFEST_FILE}' muss ein JSON-Objekt sein.`);
  }
  if (parsed.format !== QUEST_SUBMISSION_FORMAT) {
    throw new Error("Unbekanntes Lösungs-Archiv-Format (format stimmt nicht überein).");
  }
  if (parsed.version !== QUEST_SUBMISSION_VERSION) {
    throw new Error(`Nicht unterstützte Version des Lösungs-Archivs (${String(parsed.version)}).`);
  }
  if (typeof parsed.packageHash !== "string" || !parsed.packageHash.trim()) {
    throw new Error("Fehlender 'packageHash' in submission.json.");
  }
  if (!Array.isArray(parsed.quests)) {
    throw new Error("Fehlendes 'quests'-Array in submission.json.");
  }

  const quests: QuestSubmissionQuestMeta[] = [];
  for (let idx = 0; idx < parsed.quests.length; idx += 1) {
    const item = parsed.quests[idx];
    if (!isRecord(item)) {
      throw new Error(`Ungültiger Quest-Eintrag an Index ${idx} in submission.json.`);
    }
    if (
      typeof item.questId !== "string" ||
      typeof item.questPath !== "string" ||
      typeof item.questHash !== "string" ||
      typeof item.file !== "string"
    ) {
      throw new Error(`Unvollständiger Quest-Eintrag an Index ${idx} in submission.json.`);
    }
    quests.push({
      questId: item.questId,
      questPath: item.questPath,
      questHash: item.questHash,
      file: item.file,
      solved: Boolean(item.solved),
      gateCount: typeof item.gateCount === "number" ? item.gateCount : null,
      parAchieved: Boolean(item.parAchieved),
      updatedAt: typeof item.updatedAt === "string" ? item.updatedAt : "",
    });
  }

  return {
    format: QUEST_SUBMISSION_FORMAT,
    version: QUEST_SUBMISSION_VERSION,
    packageHash: parsed.packageHash.trim(),
    packageTitle: typeof parsed.packageTitle === "string" ? parsed.packageTitle : undefined,
    createdAt: typeof parsed.createdAt === "string" ? parsed.createdAt : new Date().toISOString(),
    authorName: typeof parsed.authorName === "string" ? parsed.authorName : undefined,
    comment: typeof parsed.comment === "string" ? parsed.comment : undefined,
    quests,
  };
}

export type ExportQuestSubmissionParams = {
  descriptors: readonly QuestSubmissionDescriptor[];
  packageHash: string;
  packageTitle?: string;
  authorName?: string;
  comment?: string;
  workStates?: QuestWorkStateMap;
  progress?: QuestProgressMap;
};

export type ExportQuestSubmissionResult = {
  bytes: Uint8Array;
  fileName: string;
  manifest: QuestSubmissionManifest;
  exportedCount: number;
};

/**
 * Exportiert alle bearbeiteten Quest-Arbeitsstände (ohne Aufgabenstellung) als Lösungs-ZIP.
 */
export async function exportQuestSubmissionZip(
  params: ExportQuestSubmissionParams,
): Promise<ExportQuestSubmissionResult> {
  const workStates = params.workStates ?? loadQuestWorkStates();
  const progress = params.progress ?? loadQuestProgress();
  const createdAt = new Date().toISOString();
  const cleanAuthor = params.authorName?.trim() || undefined;
  const cleanComment = params.comment?.trim() || undefined;
  const cleanTitle = params.packageTitle?.trim() || undefined;

  const questMetas: QuestSubmissionQuestMeta[] = [];
  const zipEntries: ZipWriteEntry[] = [];
  const usedFiles = new Set<string>();

  for (const descriptor of params.descriptors) {
    const workState = workStates[descriptor.questHash];
    if (!workState) {
      continue;
    }

    const baseSlug = sanitizeFileSlug(descriptor.questId, "quest");
    let filePath = `solutions/${baseSlug}.lcweb`;
    let suffix = 2;
    while (usedFiles.has(filePath)) {
      filePath = `solutions/${baseSlug}-${suffix}.lcweb`;
      suffix += 1;
    }
    usedFiles.add(filePath);

    let solved = false;
    let gateCount: number | null = null;
    let parAchieved = false;

    try {
      const { project } = parseProjectFileText(workState.circuitText);
      const circuit = resolveTargetCircuit(project, descriptor.quest.circuitId);
      if (circuit) {
        const evalResult = evaluateQuest(circuit, descriptor.quest, project);
        solved = evalResult.passed;
        gateCount = evalResult.gateCount;
        parAchieved = evalResult.parAchieved;
      }
    } catch {
      const storedProgress = progress[descriptor.questId];
      solved = Boolean(storedProgress?.solved);
      gateCount = storedProgress?.bestGateCount ?? null;
      parAchieved = Boolean(storedProgress?.parAchieved);
    }

    questMetas.push({
      questId: descriptor.questId,
      questPath: descriptor.questPath,
      questHash: descriptor.questHash,
      file: filePath,
      solved,
      gateCount,
      parAchieved,
      updatedAt: workState.updatedAt,
    });

    zipEntries.push({
      path: filePath,
      content: workState.circuitText,
    });
  }

  const manifest: QuestSubmissionManifest = {
    format: QUEST_SUBMISSION_FORMAT,
    version: QUEST_SUBMISSION_VERSION,
    packageHash: params.packageHash,
    ...(cleanTitle ? { packageTitle: cleanTitle } : {}),
    createdAt,
    ...(cleanAuthor ? { authorName: cleanAuthor } : {}),
    ...(cleanComment ? { comment: cleanComment } : {}),
    quests: questMetas,
  };

  zipEntries.unshift({
    path: QUEST_SUBMISSION_MANIFEST_FILE,
    content: JSON.stringify(manifest, null, 2),
  });

  const bytes = await createZipArchive(zipEntries, { compress: true });
  const titleSlug = cleanTitle ? sanitizeFileSlug(cleanTitle, "quests") : "quests";
  const authorSlug = cleanAuthor ? sanitizeFileSlug(cleanAuthor, "") : "";
  const fileName = authorSlug ? `${authorSlug}-${titleSlug}-solutions.zip` : `${titleSlug}-solutions.zip`;

  return {
    bytes,
    fileName,
    manifest,
    exportedCount: questMetas.length,
  };
}

export type ImportQuestSubmissionParams = {
  data: ArrayBuffer | Uint8Array;
  fileName: string;
  descriptors: readonly QuestSubmissionDescriptor[];
  expectedPackageHash: string;
};

export type ImportQuestSubmissionResult =
  | { ok: true; session: QuestSubmissionReviewSession }
  | { ok: false; error: string };

/**
 * Importiert ein Lösungs-ZIP-Archiv, verifiziert packageHash und questHashes und erstellt eine isolierte Review-Session.
 */
export async function importQuestSubmissionZip(
  params: ImportQuestSubmissionParams,
): Promise<ImportQuestSubmissionResult> {
  let zipEntries: Map<string, string>;
  try {
    zipEntries = await readZipTextEntries(params.data);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return { ok: false, error: msg };
  }

  const manifestText = findZipEntryText(zipEntries, QUEST_SUBMISSION_MANIFEST_FILE);
  if (!manifestText) {
    return {
      ok: false,
      error: `Keine '${QUEST_SUBMISSION_MANIFEST_FILE}' im Lösungs-Archiv gefunden.`,
    };
  }

  let manifest: QuestSubmissionManifest;
  try {
    manifest = parseSubmissionManifest(manifestText);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return { ok: false, error: msg };
  }

  const warnings: string[] = [];
  const packageHashMatch = manifest.packageHash === params.expectedPackageHash;
  if (!packageHashMatch) {
    warnings.push(
      `Paket-Hash stimmt nicht überein (erwartet ${params.expectedPackageHash.slice(0, 8)}, ` +
      `eingereicht ${manifest.packageHash.slice(0, 8)}).`,
    );
  }

  const descriptorById = new Map<string, QuestSubmissionDescriptor>();
  const descriptorByPath = new Map<string, QuestSubmissionDescriptor>();
  for (const descriptor of params.descriptors) {
    descriptorById.set(descriptor.questId, descriptor);
    descriptorByPath.set(normalizeZipPath(descriptor.questPath), descriptor);
  }

  const matchedDescriptorIds = new Set<string>();
  const entries: ImportedSubmissionQuestEntry[] = [];
  const entriesByQuestHash: Record<string, ImportedSubmissionQuestEntry> = {};
  const entriesByQuestId: Record<string, ImportedSubmissionQuestEntry> = {};

  for (const meta of manifest.quests) {
    const descriptor = descriptorById.get(meta.questId)
      ?? descriptorByPath.get(normalizeZipPath(meta.questPath));

    const circuitText = findZipEntryText(zipEntries, meta.file);
    let parsedProject: CircuitProject | undefined;
    let parseError: string | undefined;

    if (circuitText === undefined) {
      parseError = `Lösungsdatei '${meta.file}' fehlt im Archiv.`;
    } else {
      try {
        parsedProject = parseProjectFileText(circuitText).project;
      } catch (error: unknown) {
        const msg = error instanceof Error ? error.message : String(error);
        parseError = `Ungültige Schaltungsdatei '${meta.file}': ${msg}`;
      }
    }

    if (!descriptor) {
      const unknownEntry: ImportedSubmissionQuestEntry = {
        questId: meta.questId,
        questPath: meta.questPath,
        submittedQuestHash: meta.questHash,
        status: parseError ? "invalid_circuit" : "unknown_quest",
        circuitText,
        project: parsedProject,
        claimedSolved: meta.solved,
        claimedGateCount: meta.gateCount,
        claimedParAchieved: meta.parAchieved,
        error: parseError ?? `Quest '${meta.questId}' ist im aktuellen Paket nicht vorhanden.`,
      };
      entries.push(unknownEntry);
      warnings.push(`Unbekannter Quest '${meta.questId}' im Lösungs-Archiv.`);
      continue;
    }

    matchedDescriptorIds.add(descriptor.questId);
    const hashMatches = meta.questHash === descriptor.questHash;
    let status: QuestSubmissionVerificationStatus = "verified";
    if (parseError) {
      status = "invalid_circuit";
      warnings.push(parseError);
    } else if (!hashMatches) {
      status = "hash_mismatch";
      warnings.push(
        `Quest-Hash für '${descriptor.questId}' weicht ab (erwartet ${descriptor.questHash.slice(0, 8)}, ` +
        `eingereicht ${meta.questHash.slice(0, 8)}).`,
      );
    }

    const entry: ImportedSubmissionQuestEntry = {
      questId: descriptor.questId,
      questPath: descriptor.questPath,
      docPath: descriptor.docPath,
      expectedQuestHash: descriptor.questHash,
      submittedQuestHash: meta.questHash,
      status,
      circuitText,
      project: parsedProject,
      claimedSolved: meta.solved,
      claimedGateCount: meta.gateCount,
      claimedParAchieved: meta.parAchieved,
      error: parseError,
    };

    entries.push(entry);
    entriesByQuestHash[descriptor.questHash] = entry;
    entriesByQuestId[descriptor.questId] = entry;
  }

  for (const descriptor of params.descriptors) {
    if (matchedDescriptorIds.has(descriptor.questId)) {
      continue;
    }
    const missingEntry: ImportedSubmissionQuestEntry = {
      questId: descriptor.questId,
      questPath: descriptor.questPath,
      docPath: descriptor.docPath,
      expectedQuestHash: descriptor.questHash,
      status: "missing_submission",
    };
    entries.push(missingEntry);
    entriesByQuestHash[descriptor.questHash] = missingEntry;
    entriesByQuestId[descriptor.questId] = missingEntry;
  }

  return {
    ok: true,
    session: {
      id: createSessionId(),
      fileName: params.fileName,
      packageHash: manifest.packageHash,
      expectedPackageHash: params.expectedPackageHash,
      packageHashMatch,
      authorName: manifest.authorName,
      comment: manifest.comment,
      createdAt: manifest.createdAt,
      entries,
      entriesByQuestHash,
      entriesByQuestId,
      evaluationsByQuestId: {},
      warnings,
    },
  };
}

/**
 * Prüft alle eingereichten Schaltungen einer Review-Session gegen die lokalen, vertrauenswürdigen Quest-Definitionen.
 */
export function evaluateSubmissionSession(
  session: QuestSubmissionReviewSession,
  descriptors: readonly QuestSubmissionDescriptor[],
): QuestSubmissionReviewSession {
  const descriptorById = new Map(descriptors.map((d) => [d.questId, d]));
  const evaluationsByQuestId: Record<string, QuestEvaluationResult> = {};
  const nextWarnings = [...session.warnings];

  for (const entry of session.entries) {
    if (!entry.project) {
      continue;
    }
    const descriptor = descriptorById.get(entry.questId);
    if (!descriptor) {
      continue;
    }
    const circuit = resolveTargetCircuit(entry.project, descriptor.quest.circuitId);
    if (!circuit) {
      continue;
    }

    const result = evaluateQuest(circuit, descriptor.quest, entry.project);
    evaluationsByQuestId[descriptor.questId] = result;

    if (entry.claimedSolved === true && !result.passed) {
      const warning = `Status-Abweichung bei '${descriptor.questId}': Abgabe meldet gelöst, lokale Prüfung fehlgeschlagen.`;
      if (!nextWarnings.includes(warning)) {
        nextWarnings.push(warning);
      }
    }
  }

  return {
    ...session,
    evaluationsByQuestId,
    warnings: nextWarnings,
  };
}

export type ApplySubmissionOptions = {
  storage?: Storage | null;
  includeHashMismatch?: boolean;
};

/**
 * Übernimmt importierte Lösungsstände in den lokalen Speicher (Modus „Übernehmen / Weiterarbeiten“).
 */
export function applySubmissionToLocalWorkState(
  session: QuestSubmissionReviewSession,
  descriptors: readonly QuestSubmissionDescriptor[],
  options: ApplySubmissionOptions = {},
): { importedCount: number; skippedCount: number } {
  const descriptorById = new Map(descriptors.map((d) => [d.questId, d]));
  const includeHashMismatch = Boolean(options.includeHashMismatch);
  let importedCount = 0;
  let skippedCount = 0;

  for (const entry of session.entries) {
    const descriptor = descriptorById.get(entry.questId);
    if (!descriptor || !entry.circuitText || !entry.project) {
      if (entry.status !== "missing_submission") {
        skippedCount += 1;
      }
      continue;
    }

    const canImport = entry.status === "verified"
      || (includeHashMismatch && entry.status === "hash_mismatch");

    if (!canImport) {
      skippedCount += 1;
      continue;
    }

    saveQuestWorkState(
      {
        questHash: descriptor.questHash,
        questId: descriptor.questId,
        circuitText: entry.circuitText,
      },
      options.storage,
    );

    const circuit = resolveTargetCircuit(entry.project, descriptor.quest.circuitId);
    if (circuit) {
      const evaluation = evaluateQuest(circuit, descriptor.quest, entry.project);
      if (evaluation.passed) {
        recordQuestEvaluation(evaluation, options.storage);
      }
    }

    importedCount += 1;
  }

  return { importedCount, skippedCount };
}
