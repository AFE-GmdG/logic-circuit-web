import React from "react";

import styled from "@emotion/styled";

import type CircuitProject from "../../types/circuit/circuitProject";

import { DEFAULT_MAX_TRUTH_TABLE_ROWS } from "../../simulation/truthTable/circuitTestSocket";

import {
  loadHelpCircuitProject,
  resolveInitialCircuitId,
  sanitizeSandboxCircuitSrc,
} from "../helpCircuitLoader";
import { getHelpUiStrings } from "../helpLocales";
import type { MarkdownPluginProps } from "./pluginRegistry";

const LazyTruthTablePlaygroundView = React.lazy(() => import("../components/truthTablePlaygroundView"));

const DEFAULT_PLAYGROUND_MAX_ROWS = 256;

export type TruthTablePlaygroundPreset = {
  label: string;
  expression: string;
};

export type TruthTablePlaygroundConfig = {
  src: string;
  circuit?: string;
  filter: string;
  invert: boolean;
  presets: readonly TruthTablePlaygroundPreset[];
  maxRows: number;
  caption?: string;
};

export type TruthTablePlaygroundConfigResult =
  | { ok: true; config: TruthTablePlaygroundConfig }
  | { ok: false; error: string };

export type TruthTablePlaygroundPluginProps =
  Omit<React.ComponentPropsWithoutRef<"div">, "children"> & MarkdownPluginProps;

type PlaygroundLoadState =
  | { kind: "loading" }
  | { kind: "ready"; project: CircuitProject; initialCircuitId?: string }
  | { kind: "error"; message: string };

function stripMatchingQuotes(value: string): string {
  if (
    (value.startsWith("\"") && value.endsWith("\"") && value.length >= 2) ||
    (value.startsWith("'") && value.endsWith("'") && value.length >= 2)
  ) {
    return value.slice(1, -1);
  }
  return value;
}

function parseBooleanFlag(raw: string | undefined, fallback: boolean): boolean {
  if (raw === undefined) {
    return fallback;
  }
  const normalized = raw.trim().toLowerCase();
  if (normalized === "true" || normalized === "1" || normalized === "yes") {
    return true;
  }
  if (normalized === "false" || normalized === "0" || normalized === "no") {
    return false;
  }
  return fallback;
}

function parseMaxRows(raw: string | undefined): number {
  if (!raw) {
    return DEFAULT_PLAYGROUND_MAX_ROWS;
  }
  const parsed = Number.parseInt(raw.trim(), 10);
  if (!Number.isFinite(parsed) || parsed < 1) {
    return DEFAULT_PLAYGROUND_MAX_ROWS;
  }
  return Math.min(DEFAULT_MAX_TRUTH_TABLE_ROWS, parsed);
}

export function parsePlaygroundPresets(rawContent: string): TruthTablePlaygroundPreset[] {
  const presets: TruthTablePlaygroundPreset[] = [];
  if (!rawContent) {
    return presets;
  }

  for (const line of rawContent.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const colonIndex = trimmed.indexOf(":");
    if (colonIndex <= 0) {
      continue;
    }

    const key = trimmed.slice(0, colonIndex).trim().toLowerCase();
    if (key !== "preset") {
      continue;
    }

    const rawValue = stripMatchingQuotes(trimmed.slice(colonIndex + 1).trim());
    if (!rawValue) {
      continue;
    }

    const pipeIndex = rawValue.indexOf("|");
    if (pipeIndex > 0) {
      const label = rawValue.slice(0, pipeIndex).trim();
      const expression = rawValue.slice(pipeIndex + 1).trim().replace(/\\n/g, "\n");
      if (label && expression) {
        presets.push({ label, expression });
      }
    } else {
      const expression = rawValue.replace(/\\n/g, "\n");
      presets.push({ label: rawValue, expression });
    }
  }

  return presets;
}

export function parseTruthTablePlaygroundConfig(
  params: Record<string, string>,
  rawContent = "",
): TruthTablePlaygroundConfigResult {
  const src = sanitizeSandboxCircuitSrc(params.src ?? "");
  if (!src) {
    return { ok: false, error: "Missing required parameter: src" };
  }

  const circuit = params.circuit?.trim() || undefined;
  const filter = params.filter?.trim() ?? "";
  const caption = params.caption?.trim() || undefined;

  return {
    ok: true,
    config: {
      src,
      circuit,
      filter,
      invert: parseBooleanFlag(params.invert, false),
      presets: parsePlaygroundPresets(rawContent),
      maxRows: parseMaxRows(params.maxRows),
      caption,
    },
  };
}

const TruthTablePlaygroundPlugin = styled(({
  language: _language,
  rawContent,
  params,
  helpLanguage,
  currentDocPath: _currentDocPath,
  ...other
}: TruthTablePlaygroundPluginProps) => {
  const [reloadNonce, setReloadNonce] = React.useState(0);
  const [loadState, setLoadState] = React.useState<PlaygroundLoadState>({ kind: "loading" });

  const ui = React.useMemo(
    () => getHelpUiStrings(helpLanguage),
    [helpLanguage],
  );

  const parsedConfig = React.useMemo(
    () => parseTruthTablePlaygroundConfig(params, rawContent),
    [params, rawContent],
  );

  React.useEffect(
    () => {
      if (!parsedConfig.ok) {
        setLoadState({ kind: "error", message: parsedConfig.error });
        return undefined;
      }

      let cancelled = false;
      setLoadState({ kind: "loading" });

      void loadHelpCircuitProject(parsedConfig.config.src)
        .then((project) => {
          if (cancelled) {
            return;
          }
          const initialCircuitId = resolveInitialCircuitId(project, parsedConfig.config.circuit);
          setLoadState({ kind: "ready", project, initialCircuitId });
        })
        .catch((error: unknown) => {
          if (cancelled) {
            return;
          }
          const message = error instanceof Error ? error.message : String(error);
          setLoadState({ kind: "error", message });
        });

      return () => {
        cancelled = true;
      };
    },
    [parsedConfig, reloadNonce],
  );

  const handleRetry = React.useCallback(
    () => {
      setReloadNonce((prev) => prev + 1);
    },
    [],
  );

  if (!parsedConfig.ok || loadState.kind === "error") {
    const detail = !parsedConfig.ok
      ? parsedConfig.error
      : loadState.kind === "error"
        ? loadState.message
        : "";
    return (
      <div data-component="TruthTablePlaygroundPlugin" className="playground-card error" role="alert" {...other}>
        <div className="playground-error-title">{ui.playgroundError}</div>
        <div className="playground-error-detail">{detail}</div>
        {parsedConfig.ok && (
          <button type="button" className="playground-retry-btn" onClick={handleRetry}>
            {ui.playgroundRetry}
          </button>
        )}
      </div>
    );
  }

  if (loadState.kind === "loading") {
    return (
      <div data-component="TruthTablePlaygroundPlugin" className="playground-card" role="status" {...other}>
        {ui.playgroundLoading}
      </div>
    );
  }

  return (
    <div data-component="TruthTablePlaygroundPlugin" {...other}>
      <React.Suspense
        fallback={(
          <div className="playground-card" role="status">
            {ui.playgroundLoading}
          </div>
        )}
      >
        <LazyTruthTablePlaygroundView
          project={loadState.project}
          initialCircuitId={loadState.initialCircuitId}
          config={parsedConfig.config}
          helpLanguage={helpLanguage}
        />
      </React.Suspense>
    </div>
  );
})({
  width: "100%",
  margin: "1.25rem 0",

  "& > .playground-card": {
    padding: "1.25rem",
    borderRadius: "0.5rem",
    border: "1px solid var(--color-border-subtle)",
    backgroundColor: "var(--color-bg-surface)",
    color: "var(--color-text-secondary)",
    fontSize: "0.9rem",
  },

  "& > .playground-card.error": {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: "0.5rem",
    borderColor: "var(--color-error-border)",
    backgroundColor: "var(--color-error-bg)",
  },

  "& .playground-error-title": {
    color: "var(--color-error-text)",
    fontWeight: 600,
    fontSize: "0.95rem",
  },

  "& .playground-error-detail": {
    color: "var(--color-error-text-soft)",
    fontSize: "0.85rem",
  },

  "& .playground-retry-btn": {
    marginTop: "0.25rem",
    padding: "0.35rem 0.75rem",
    borderRadius: "0.375rem",
    border: "1px solid var(--color-border-strong)",
    backgroundColor: "var(--color-bg-elevated)",
    color: "var(--color-text-primary)",
    fontSize: "0.825rem",
    cursor: "pointer",
  },
});

export default TruthTablePlaygroundPlugin;
