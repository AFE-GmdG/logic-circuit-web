import type CircuitProject from "../types/circuit/circuitProject";

import { serializeNativeProject } from "./storage/nativeProjectWriter";

export const SANDBOX_HANDOFF_QUERY_PARAM = "sandbox";
export const SANDBOX_HANDOFF_STORAGE_PREFIX = "lcweb-sandbox-handoff:";
export const SANDBOX_HANDOFF_TTL_MS = 10 * 60 * 1000;

export type SandboxHandoffPayload = {
  projectText: string;
  circuitId?: string;
  fileName?: string;
  createdAt: number;
  expiresAt: number;
};

export type StoreSandboxHandoffOptions = {
  circuitId?: string;
  fileName?: string;
  now?: number;
  ttlMs?: number;
};

function getSafeLocalStorage(): Storage | null {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      return window.localStorage;
    }
    if (typeof localStorage !== "undefined") {
      return localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function createHandoffToken(now: number): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
  } catch {
    // Fallback auf Zeitstempel + Zufallswert
  }
  return `${now.toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function pruneExpiredSandboxHandoffs(now = Date.now()): void {
  const storage = getSafeLocalStorage();
  if (!storage) {
    return;
  }

  try {
    const keysToRemove: string[] = [];
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);
      if (!key || !key.startsWith(SANDBOX_HANDOFF_STORAGE_PREFIX)) {
        continue;
      }
      const raw = storage.getItem(key);
      if (!raw) {
        keysToRemove.push(key);
        continue;
      }
      try {
        const parsed = JSON.parse(raw) as Partial<SandboxHandoffPayload>;
        if (typeof parsed.expiresAt !== "number" || parsed.expiresAt < now || typeof parsed.projectText !== "string") {
          keysToRemove.push(key);
        }
      } catch {
        keysToRemove.push(key);
      }
    }

    for (const key of keysToRemove) {
      storage.removeItem(key);
    }
  } catch {
    // Ignoriere Storage-Fehler im Private Mode oder bei gesperrtem Zugriff
  }
}

export function storeSandboxHandoff(
  project: CircuitProject,
  options: StoreSandboxHandoffOptions = {},
): string | null {
  const storage = getSafeLocalStorage();
  if (!storage) {
    return null;
  }

  const now = options.now ?? Date.now();
  const ttlMs = Math.max(1000, options.ttlMs ?? SANDBOX_HANDOFF_TTL_MS);
  pruneExpiredSandboxHandoffs(now);

  const token = createHandoffToken(now);
  const payload: SandboxHandoffPayload = {
    projectText: serializeNativeProject(project),
    circuitId: options.circuitId,
    fileName: options.fileName,
    createdAt: now,
    expiresAt: now + ttlMs,
  };

  try {
    storage.setItem(`${SANDBOX_HANDOFF_STORAGE_PREFIX}${token}`, JSON.stringify(payload));
    return token;
  } catch {
    return null;
  }
}

export function buildSandboxHandoffUrl(token: string): string {
  return `./index.html?${SANDBOX_HANDOFF_QUERY_PARAM}=${encodeURIComponent(token)}`;
}

export function consumeSandboxHandoff(token: string, now = Date.now()): SandboxHandoffPayload | null {
  const trimmedToken = token.trim();
  if (!trimmedToken) {
    return null;
  }

  const storage = getSafeLocalStorage();
  if (!storage) {
    return null;
  }

  const key = `${SANDBOX_HANDOFF_STORAGE_PREFIX}${trimmedToken}`;
  try {
    const raw = storage.getItem(key);
    storage.removeItem(key);
    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw) as Partial<SandboxHandoffPayload>;
    if (
      typeof parsed.projectText !== "string" ||
      !parsed.projectText.trim() ||
      typeof parsed.expiresAt !== "number" ||
      parsed.expiresAt < now
    ) {
      return null;
    }

    return {
      projectText: parsed.projectText,
      circuitId: typeof parsed.circuitId === "string" ? parsed.circuitId : undefined,
      fileName: typeof parsed.fileName === "string" ? parsed.fileName : undefined,
      createdAt: typeof parsed.createdAt === "number" ? parsed.createdAt : now,
      expiresAt: parsed.expiresAt,
    };
  } catch {
    return null;
  }
}

export function consumeSandboxHandoffFromLocation(now = Date.now()): SandboxHandoffPayload | null {
  if (typeof window === "undefined" || !window.location) {
    return null;
  }

  const searchParams = new URLSearchParams(window.location.search);
  const token = searchParams.get(SANDBOX_HANDOFF_QUERY_PARAM);
  if (!token) {
    return null;
  }

  searchParams.delete(SANDBOX_HANDOFF_QUERY_PARAM);
  const nextSearch = searchParams.toString();
  const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}${window.location.hash}`;

  try {
    window.history?.replaceState?.(null, "", nextUrl);
  } catch {
    // Ignoriere History-Fehler in restriktiven Umgebungen
  }

  return consumeSandboxHandoff(token, now);
}

export function openSandboxInMainEditor(
  project: CircuitProject,
  options: { circuitId?: string; fileName?: string } = {},
): boolean {
  if (typeof window === "undefined" || typeof window.open !== "function") {
    return false;
  }

  const token = storeSandboxHandoff(project, options);
  if (!token) {
    return false;
  }

  window.open(buildSandboxHandoffUrl(token), "_blank", "noopener,noreferrer");
  return true;
}
