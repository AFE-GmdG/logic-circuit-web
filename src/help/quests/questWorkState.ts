export const QUEST_WORKSTATE_STORAGE_KEY = "logic-circuit-web.quest-workstate.v1";
export const QUEST_WORKSTATE_CHANGED_EVENT = "lcw-quest-workstate-changed";

export type QuestWorkStateEntry = {
  questHash: string;
  questId: string;
  circuitText: string;
  updatedAt: string;
};

export type QuestWorkStateMap = Record<string, QuestWorkStateEntry>;

function getDefaultStorage(): Storage | null {
  try {
    return typeof window !== "undefined" && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}

function notifyWorkStateChanged(storage?: Storage | null): void {
  if (storage === undefined && typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(QUEST_WORKSTATE_CHANGED_EVENT));
  }
}

function isQuestWorkStateEntry(value: unknown): value is QuestWorkStateEntry {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.questHash === "string" &&
    record.questHash.length > 0 &&
    typeof record.questId === "string" &&
    typeof record.circuitText === "string" &&
    typeof record.updatedAt === "string"
  );
}

function persistWorkStateMap(map: QuestWorkStateMap, storage?: Storage | null): boolean {
  const target = storage === undefined ? getDefaultStorage() : storage;
  if (!target) {
    return false;
  }
  try {
    if (Object.keys(map).length === 0) {
      target.removeItem(QUEST_WORKSTATE_STORAGE_KEY);
    } else {
      target.setItem(QUEST_WORKSTATE_STORAGE_KEY, JSON.stringify(map));
    }
    notifyWorkStateChanged(storage);
    return true;
  } catch {
    // Ignoriert Storage-Quota- oder Private-Mode-Fehler defensiv
    return false;
  }
}

export function loadQuestWorkStates(storage?: Storage | null): QuestWorkStateMap {
  const target = storage === undefined ? getDefaultStorage() : storage;
  if (!target) {
    return {};
  }

  try {
    const raw = target.getItem(QUEST_WORKSTATE_STORAGE_KEY);
    if (!raw) {
      return {};
    }
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    const result: QuestWorkStateMap = {};
    for (const [key, val] of Object.entries(parsed as Record<string, unknown>)) {
      if (isQuestWorkStateEntry(val) && key === val.questHash) {
        result[key] = val;
      }
    }
    return result;
  } catch {
    return {};
  }
}

export function getQuestWorkState(questHash: string, storage?: Storage | null): QuestWorkStateEntry | null {
  if (!questHash) {
    return null;
  }
  const all = loadQuestWorkStates(storage);
  return all[questHash] ?? null;
}

export function saveQuestWorkState(
  entry: { questHash: string; questId: string; circuitText: string; updatedAt?: string },
  storage?: Storage | null,
): QuestWorkStateMap {
  const current = loadQuestWorkStates(storage);
  if (!entry.questHash) {
    return current;
  }

  const next: QuestWorkStateMap = {
    ...current,
    [entry.questHash]: {
      questHash: entry.questHash,
      questId: entry.questId,
      circuitText: entry.circuitText,
      updatedAt: entry.updatedAt ?? new Date().toISOString(),
    },
  };
  persistWorkStateMap(next, storage);
  return next;
}

export function deleteQuestWorkState(questHash: string, storage?: Storage | null): QuestWorkStateMap {
  if (!questHash) {
    return loadQuestWorkStates(storage);
  }
  return deleteQuestWorkStates([questHash], storage);
}

export function deleteQuestWorkStates(
  questHashes: readonly string[],
  storage?: Storage | null,
): QuestWorkStateMap {
  const current = loadQuestWorkStates(storage);
  if (questHashes.length === 0) {
    return current;
  }
  const next: QuestWorkStateMap = { ...current };
  let removed = false;
  for (const hash of questHashes) {
    if (hash && Object.prototype.hasOwnProperty.call(next, hash)) {
      delete next[hash];
      removed = true;
    }
  }
  if (removed) {
    persistWorkStateMap(next, storage);
  }
  return next;
}

export function clearAllQuestWorkStates(storage?: Storage | null): void {
  const target = storage === undefined ? getDefaultStorage() : storage;
  if (!target) {
    return;
  }
  try {
    target.removeItem(QUEST_WORKSTATE_STORAGE_KEY);
    notifyWorkStateChanged(storage);
  } catch {
    // Ignoriert Storage-Fehler defensiv
  }
}
