import React from "react";

import styled from "@emotion/styled";

import { getHelpUiStrings } from "../helpLocales";
import { buildHelpHash, sanitizeHelpPath } from "../helpRouter";
import type { HelpLanguage, HelpManifestNode } from "../types";

export type HelpPrevNextProps = Omit<React.ComponentPropsWithoutRef<"nav">, "children"> & {
  prevNode: HelpManifestNode | null;
  nextNode: HelpManifestNode | null;
  language: HelpLanguage;
  defaultLanguage: HelpLanguage;
};

const HelpPrevNext = styled(({
  prevNode,
  nextNode,
  language,
  defaultLanguage,
  ...other
}: HelpPrevNextProps) => {
  const ui = React.useMemo(
    () => getHelpUiStrings(language),
    [language],
  );

  if (!prevNode && !nextNode) {
    return null;
  }

  const prevPath = prevNode?.path ? sanitizeHelpPath(prevNode.path) : "";
  const nextPath = nextNode?.path ? sanitizeHelpPath(nextNode.path) : "";

  return (
    <nav data-component="HelpPrevNext" {...other}>
      <div className="prev-slot">
        {prevNode && prevPath && (
          <a className="nav-card" href={buildHelpHash({ language, path: prevPath })}>
            <span className="nav-label">← {ui.prevPage}</span>
            <span className="nav-title">
              {prevNode.title[language] || prevNode.title[defaultLanguage] || prevNode.id}
            </span>
          </a>
        )}
      </div>

      <div className="next-slot">
        {nextNode && nextPath && (
          <a className="nav-card next" href={buildHelpHash({ language, path: nextPath })}>
            <span className="nav-label">{ui.nextPage} →</span>
            <span className="nav-title">
              {nextNode.title[language] || nextNode.title[defaultLanguage] || nextNode.id}
            </span>
          </a>
        )}
      </div>
    </nav>
  );
})({
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: "1rem",
  marginTop: "2.5rem",
  paddingTop: "1.5rem",
  borderTop: "1px solid var(--color-border-subtle)",

  "& .nav-card": {
    display: "flex",
    flexDirection: "column",
    gap: "0.25rem",
    padding: "0.85rem 1rem",
    borderRadius: "0.5rem",
    border: "1px solid var(--color-border-subtle)",
    backgroundColor: "var(--color-bg-surface)",
    textDecoration: "none",
    transition: "border-color 0.15s ease, background-color 0.15s ease",
  },

  "& .nav-card:hover": {
    borderColor: "var(--color-accent-primary)",
    backgroundColor: "var(--color-bg-elevated)",
  },

  "& .nav-card.next": {
    textAlign: "right",
  },

  "& .nav-label": {
    fontSize: "0.75rem",
    color: "var(--color-text-muted)",
  },

  "& .nav-title": {
    fontSize: "0.925rem",
    fontWeight: 600,
    color: "var(--color-accent-primary)",
  },
});

export default HelpPrevNext;
