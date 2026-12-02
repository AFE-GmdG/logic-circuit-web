import React from "react";

import styled from "@emotion/styled";

import { getHelpUiStrings } from "../helpLocales";
import type { MarkdownPluginProps } from "./pluginRegistry";

export type MermaidPluginProps = Omit<React.ComponentPropsWithoutRef<"div">, "children"> & MarkdownPluginProps;

type MermaidRenderState =
  | { kind: "loading" }
  | { kind: "ready"; svg: string }
  | { kind: "error"; message: string };

let isMermaidInitialized = false;

const MermaidPlugin = styled(({
  language: _language,
  rawContent,
  params: _params,
  helpLanguage,
  currentDocPath: _currentDocPath,
  ...other
}: MermaidPluginProps) => {
  const reactId = React.useId();
  const [renderState, setRenderState] = React.useState<MermaidRenderState>({ kind: "loading" });

  const ui = React.useMemo(
    () => getHelpUiStrings(helpLanguage),
    [helpLanguage],
  );

  React.useEffect(
    () => {
      let cancelled = false;
      const source = rawContent.trim();

      if (!source) {
        setRenderState({ kind: "error", message: "Empty Mermaid diagram" });
        return undefined;
      }

      setRenderState({ kind: "loading" });
      const renderId = `mermaid_${reactId.replace(/[^a-zA-Z0-9_-]/g, "_")}`;

      void (async () => {
        try {
          const { default: mermaid } = await import("mermaid");
          if (!isMermaidInitialized) {
            mermaid.initialize({
              startOnLoad: false,
              theme: "dark",
              securityLevel: "strict",
            });
            isMermaidInitialized = true;
          }

          const result = await mermaid.render(renderId, source);
          if (!cancelled) {
            setRenderState({ kind: "ready", svg: result.svg });
          }
        } catch (error: unknown) {
          if (!cancelled) {
            const message = error instanceof Error ? error.message : String(error);
            setRenderState({ kind: "error", message });
          }
        }
      })();

      return () => {
        cancelled = true;
      };
    },
    [rawContent, reactId],
  );

  return (
    <div data-component="MermaidPlugin" {...other}>
      {renderState.kind === "loading" && (
        <div className="mermaid-status" role="status">
          {ui.mermaidLoading}
        </div>
      )}

      {renderState.kind === "error" && (
        <div className="mermaid-error" role="alert">
          <div className="mermaid-error-title">{ui.mermaidError}</div>
          <div className="mermaid-error-detail">{renderState.message}</div>
          <pre className="mermaid-fallback-source">
            <code>{rawContent}</code>
          </pre>
        </div>
      )}

      {renderState.kind === "ready" && (
        <div
          className="mermaid-svg-container"
          dangerouslySetInnerHTML={{ __html: renderState.svg }}
        />
      )}
    </div>
  );
})({
  width: "100%",
  margin: "1.25rem 0",
  padding: "1rem",
  borderRadius: "0.5rem",
  backgroundColor: "var(--color-bg-surface)",
  border: "1px solid var(--color-border-subtle)",
  overflowX: "auto",

  "& > .mermaid-status": {
    color: "var(--color-text-secondary)",
    fontSize: "0.9rem",
  },

  "& > .mermaid-svg-container": {
    display: "flex",
    justifyContent: "center",
    minWidth: 0,
  },

  "& > .mermaid-svg-container > svg": {
    maxWidth: "100%",
    height: "auto",
  },

  "& > .mermaid-error": {
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
  },

  "& > .mermaid-error > .mermaid-error-title": {
    color: "var(--color-error-text)",
    fontWeight: 600,
    fontSize: "0.95rem",
  },

  "& > .mermaid-error > .mermaid-error-detail": {
    color: "var(--color-error-text-soft)",
    fontSize: "0.85rem",
  },

  "& > .mermaid-error > .mermaid-fallback-source": {
    margin: 0,
    padding: "0.75rem",
    borderRadius: "0.375rem",
    backgroundColor: "var(--color-bg-base)",
    border: "1px solid var(--color-border-subtle)",
    color: "var(--color-text-primary)",
    fontFamily: "var(--font-family-mono)",
    fontSize: "0.85em",
    overflowX: "auto",
  },
});

export default MermaidPlugin;
