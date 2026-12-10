import type {
  QuestEvaluationResult,
  QuestProgressEntry,
  QuestProgressMap,
} from "./questTypes";

export const QUEST_PROGRESS_STORAGE_KEY = "logic-circuit-web.quest-progress.v1";

function getDefaultStorage(): Storage | null {
  try {
    return typeof window !== "undefined" && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}

function isQuestProgressEntry(value: unknown): value is QuestProgressEntry {
  if (!value || typeof value !== "object") {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.questId === "string" &&
    typeof record.solved === "boolean" &&
    (record.bestGateCount === null || typeof record.bestGateCount === "number") &&
    typeof record.parAchieved === "boolean" &&
    typeof record.updatedAt === "string"
  );
}

export function loadQuestProgress(storage?: Storage | null): QuestProgressMap {
  const target = storage === undefined ? getDefaultStorage() : storage;
  if (!target) {
    return {};
  }

  try {
    const raw = target.getItem(QUEST_PROGRESS_STORAGE_KEY);
    if (!raw) {
      return {};
    }
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    const result: QuestProgressMap = {};
    for (const [key, val] of Object.entries(parsed as Record<string, unknown>)) {
      if (isQuestProgressEntry(val)) {
        result[key] = val;
      }
    }
    return result;
  } catch {
    return {};
  }
}

export function saveQuestProgress(progress: QuestProgressMap, storage?: Storage | null): void {
  const target = storage === undefined ? getDefaultStorage() : storage;
  if (!target) {
    return;
  }

  try {
    target.setItem(QUEST_PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignoriert Storage-Quota- oder Private-Mode-Fehler defensiv
  }
}

export function recordQuestEvaluation(
  evaluation: QuestEvaluationResult,
  storage?: Storage | null,
): QuestProgressMap {
  const current = loadQuestProgress(storage);
  if (!evaluation.passed) {
    return current;
  }

  const prev = current[evaluation.questId];
  const bestGateCount = prev?.bestGateCount !== null && prev?.bestGateCount !== undefined
    ? Math.min(prev.bestGateCount, evaluation.gateCount)
    : evaluation.gateCount;

  const updated: QuestProgressMap = {
    ...current,
    [evaluation.questId]: {
      questId: evaluation.questId,
      solved: true,
      bestGateCount,
      parAchieved: Boolean(prev?.parAchieved || evaluation.parAchieved),
      updatedAt: new Date().toISOString(),
    },
  };

  saveQuestProgress(updated, storage);
  return updated;
}

export function resetQuestProgress(storage?: Storage | null): void {
  const target = storage === undefined ? getDefaultStorage() : storage;
  if (!target) {
    return;
  }
  try {
    target.removeItem(QUEST_PROGRESS_STORAGE_KEY);
  } catch {
    // Ignoriert Storage-Fehler defensiv
  }
}

export function resetQuestProgressForIds(
  questIds: readonly string[],
  storage?: Storage | null,
): QuestProgressMap {
  const current = loadQuestProgress(storage);
  if (questIds.length === 0) {
    return current;
  }
  const next: QuestProgressMap = { ...current };
  for (const id of questIds) {
    delete next[id];
  }
  saveQuestProgress(next, storage);
  return next;
}
