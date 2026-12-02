import React from "react";

import styled from "@emotion/styled";

import type CircuitProject from "../../types/circuit/circuitProject";

import {
  loadHelpCircuitProject,
  parseCircuitSandboxConfig,
  resolveInitialCircuitId,
} from "../helpCircuitLoader";
import { getHelpUiStrings } from "../helpLocales";
import type { MarkdownPluginProps } from "./pluginRegistry";

const LazyCircuitSandboxView = React.lazy(() => import("../components/circuitSandboxView"));

export type CircuitSandboxPluginProps = Omit<React.ComponentPropsWithoutRef<"div">, "children"> & MarkdownPluginProps;

type SandboxLoadState =
  | { kind: "loading" }
  | { kind: "ready"; project: CircuitProject; initialCircuitId?: string }
  | { kind: "error"; message: string };

const CircuitSandboxPlugin = styled(({
  language: _language,
  rawContent: _rawContent,
  params,
  helpLanguage,
  currentDocPath: _currentDocPath,
  ...other
}: CircuitSandboxPluginProps) => {
  const [reloadNonce, setReloadNonce] = React.useState(0);
  const [loadState, setLoadState] = React.useState<SandboxLoadState>({ kind: "loading" });

  const ui = React.useMemo(
    () => getHelpUiStrings(helpLanguage),
    [helpLanguage],
  );

  const parsedConfig = React.useMemo(
    () => parseCircuitSandboxConfig(params),
    [params],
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
      <div data-component="CircuitSandboxPlugin" className="sandbox-card error" role="alert" {...other}>
        <div className="sandbox-error-title">{ui.sandboxError}</div>
        <div className="sandbox-error-detail">{detail}</div>
        {parsedConfig.ok && (
          <button type="button" className="sandbox-retry-btn" onClick={handleRetry}>
            {ui.sandboxRetry}
          </button>
        )}
      </div>
    );
  }

  if (loadState.kind === "loading") {
    return (
      <div data-component="CircuitSandboxPlugin" className="sandbox-card" role="status" {...other}>
        {ui.sandboxLoading}
      </div>
    );
  }

  return (
    <div data-component="CircuitSandboxPlugin" {...other}>
      <React.Suspense
        fallback={(
          <div className="sandbox-card" role="status">
            {ui.sandboxLoading}
          </div>
        )}
      >
        <LazyCircuitSandboxView
          initialProject={loadState.project}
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

  "& > .sandbox-card": {
    padding: "1.25rem",
    borderRadius: "0.5rem",
    border: "1px solid var(--color-border-subtle)",
    backgroundColor: "var(--color-bg-surface)",
    color: "var(--color-text-secondary)",
    fontSize: "0.9rem",
  },

  "& > .sandbox-card.error": {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: "0.5rem",
    borderColor: "var(--color-error-border)",
    backgroundColor: "var(--color-error-bg)",
  },

  "& .sandbox-error-title": {
    color: "var(--color-error-text)",
    fontWeight: 600,
    fontSize: "0.95rem",
  },

  "& .sandbox-error-detail": {
    color: "var(--color-error-text-soft)",
    fontSize: "0.85rem",
  },

  "& .sandbox-retry-btn": {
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

export default CircuitSandboxPlugin;
