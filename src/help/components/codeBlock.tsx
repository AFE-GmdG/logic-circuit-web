import React from "react";

import styled from "@emotion/styled";

export type CodeBlockProps = Omit<React.ComponentPropsWithoutRef<"div">, "children"> & {
  code: string;
  language?: string;
  copyLabel: string;
  copiedLabel: string;
};

const CodeBlock = styled(({
  code,
  language,
  copyLabel,
  copiedLabel,
  ...other
}: CodeBlockProps) => {
  const [copied, setCopied] = React.useState(false);
  const timerRef = React.useRef<number | null>(null);

  React.useEffect(
    () => () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    },
    [],
  );

  const handleCopy = React.useCallback(
    () => {
      if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
        return;
      }

      void navigator.clipboard.writeText(code).then(() => {
        setCopied(true);
        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current);
        }
        timerRef.current = window.setTimeout(() => {
          setCopied(false);
          timerRef.current = null;
        }, 1800);
      }).catch(() => {
        // Zwischenablage-Fehler still ignorieren
      });
    },
    [code],
  );

  return (
    <div data-component="CodeBlock" {...other}>
      <div className="code-block-header">
        <span className="code-block-lang">{language || "text"}</span>
        <button
          type="button"
          className={copied ? "code-copy-btn copied" : "code-copy-btn"}
          onClick={handleCopy}
        >
          {copied ? copiedLabel : copyLabel}
        </button>
      </div>
      <pre className="code-block-pre">
        <code>{code}</code>
      </pre>
    </div>
  );
})({
  width: "100%",
  margin: "1.25rem 0",
  borderRadius: "0.5rem",
  backgroundColor: "var(--color-bg-surface)",
  border: "1px solid var(--color-border-subtle)",
  overflow: "hidden",

  "& > .code-block-header": {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0.45rem 0.85rem",
    backgroundColor: "var(--color-bg-elevated)",
    borderBottom: "1px solid var(--color-border-subtle)",
  },

  "& > .code-block-header > .code-block-lang": {
    fontSize: "0.75rem",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.04em",
    color: "var(--color-text-muted)",
    fontFamily: "var(--font-family-mono)",
  },

  "& > .code-block-header > .code-copy-btn": {
    padding: "0.2rem 0.55rem",
    borderRadius: "0.25rem",
    border: "1px solid var(--color-border-strong)",
    backgroundColor: "transparent",
    color: "var(--color-text-secondary)",
    fontSize: "0.75rem",
    fontWeight: 500,
    cursor: "pointer",
    transition: "background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease",
  },

  "& > .code-block-header > .code-copy-btn:hover": {
    backgroundColor: "var(--color-surface-hover)",
    color: "var(--color-text-primary)",
  },

  "& > .code-block-header > .code-copy-btn.copied": {
    backgroundColor: "var(--color-success-bg)",
    borderColor: "var(--color-success-border)",
    color: "var(--color-logic-high)",
  },

  "& > .code-block-pre": {
    margin: 0,
    padding: "1rem 1.15rem",
    overflowX: "auto",
    fontFamily: "var(--font-family-mono)",
    fontSize: "0.875em",
    lineHeight: 1.6,
    color: "var(--color-text-primary)",
  },

  "& > .code-block-pre > code": {
    fontFamily: "inherit",
  },
});

export default CodeBlock;
