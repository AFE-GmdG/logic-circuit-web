import { afterEach, describe, expect, it, vi } from "vitest";

import { createEmptyCircuitProject } from "../utils/circuitLayout";
import {
  buildSandboxHandoffUrl,
  consumeSandboxHandoff,
  consumeSandboxHandoffFromLocation,
  pruneExpiredSandboxHandoffs,
  SANDBOX_HANDOFF_STORAGE_PREFIX,
  storeSandboxHandoff,
} from "../utils/sandboxHandoff";

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
  };
}

describe("sandboxHandoff", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("stores and consumes one-time handoff payload with circuitId and fileName", () => {
    const storage = createMemoryStorage();
    vi.stubGlobal("localStorage", storage);

    const project = createEmptyCircuitProject();
    const circuitId = project.logicalCircuits[0].logicalCircuitId;
    const token = storeSandboxHandoff(project, {
      circuitId,
      fileName: "quickstart-AND.lcweb",
      now: 10_000,
    });

    expect(token).toBeTruthy();
    expect(buildSandboxHandoffUrl(token!)).toBe(`./index.html?sandbox=${encodeURIComponent(token!)}`);

    const consumed = consumeSandboxHandoff(token!, 11_000);
    expect(consumed).not.toBeNull();
    expect(consumed?.circuitId).toBe(circuitId);
    expect(consumed?.fileName).toBe("quickstart-AND.lcweb");
    expect(consumed?.projectText).toContain(circuitId);

    // Einmal-Token darf kein zweites Mal konsumiert werden
    expect(consumeSandboxHandoff(token!, 11_000)).toBeNull();
  });

  it("rejects expired tokens and prunes expired or corrupt entries", () => {
    const storage = createMemoryStorage();
    vi.stubGlobal("localStorage", storage);

    const project = createEmptyCircuitProject();
    const expiredToken = storeSandboxHandoff(project, { now: 1_000, ttlMs: 5_000 });
    expect(expiredToken).toBeTruthy();

    storage.setItem(`${SANDBOX_HANDOFF_STORAGE_PREFIX}corrupt`, "{not-json");
    storage.setItem("unrelated-key", "keep-me");

    expect(consumeSandboxHandoff(expiredToken!, 7_000)).toBeNull();
    pruneExpiredSandboxHandoffs(7_000);

    expect(storage.getItem(`${SANDBOX_HANDOFF_STORAGE_PREFIX}corrupt`)).toBeNull();
    expect(storage.getItem("unrelated-key")).toBe("keep-me");
  });

  it("consumes handoff token from window.location and strips only sandbox param via replaceState", () => {
    const storage = createMemoryStorage();
    const replaceState = vi.fn();
    vi.stubGlobal("localStorage", storage);
    vi.stubGlobal("window", {
      localStorage: storage,
      location: {
        pathname: "/logic-circuit/",
        search: "?foo=bar&sandbox=abc123&baz=1",
        hash: "#section",
      },
      history: {
        replaceState,
      },
    });

    const project = createEmptyCircuitProject();
    storage.setItem(
      `${SANDBOX_HANDOFF_STORAGE_PREFIX}abc123`,
      JSON.stringify({
        projectText: JSON.stringify(project),
        fileName: "demo.lcweb",
        createdAt: 1000,
        expiresAt: 20_000,
      }),
    );

    const payload = consumeSandboxHandoffFromLocation(5_000);
    expect(payload?.fileName).toBe("demo.lcweb");
    expect(replaceState).toHaveBeenCalledWith(null, "", "/logic-circuit/?foo=bar&baz=1#section");
    expect(storage.getItem(`${SANDBOX_HANDOFF_STORAGE_PREFIX}abc123`)).toBeNull();
  });
});
