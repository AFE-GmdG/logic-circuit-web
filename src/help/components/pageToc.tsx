import React from "react";

import styled from "@emotion/styled";

import { getHelpUiStrings } from "../helpLocales";
import { buildHelpHash } from "../helpRouter";
import type { HelpHeading } from "../helpSearchIndex";
import type { HelpLanguage } from "../types";

export type PageTocProps = Omit<React.ComponentPropsWithoutRef<"aside">, "children"> & {
  headings: readonly HelpHeading[];
  language: HelpLanguage;
  currentDocPath: string;
  activeAnchor?: string;
};

const PageToc = styled(({
  headings,
  language,
  currentDocPath,
  activeAnchor,
  ...other
}: PageTocProps) => {
  const ui = React.useMemo(
    () => getHelpUiStrings(language),
    [language],
  );

  if (headings.length === 0) {
    return null;
  }

  return (
    <aside data-component="PageToc" aria-label={ui.tocTitle} {...other}>
      <div className="toc-title">{ui.tocTitle}</div>
      <ul className="toc-list">
        {headings.map((heading) => {
          const isActive = activeAnchor === heading.id;
          return (
            <li
              key={heading.id}
              className={`toc-item level-${heading.level}`}
            >
              <a
                className={isActive ? "toc-link active" : "toc-link"}
                href={buildHelpHash({
                  language,
                  path: currentDocPath,
                  anchor: heading.id,
                })}
              >
                {heading.text}
              </a>
            </li>
          );
        })}
      </ul>
    </aside>
  );
})({
  display: "flex",
  flexDirection: "column",
  gap: "0.5rem",
  paddingLeft: "1rem",
  borderLeft: "1px solid var(--color-border-subtle)",

  "& > .toc-title": {
    fontSize: "0.75rem",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    color: "var(--color-text-muted)",
  },

  "& > .toc-list": {
    listStyle: "none",
    margin: 0,
    padding: 0,
    display: "flex",
    flexDirection: "column",
    gap: "0.25rem",
  },

  "& .toc-item.level-3": {
    paddingLeft: "0.75rem",
  },

  "& .toc-item.level-4": {
    paddingLeft: "1.5rem",
  },

  "& .toc-link": {
    display: "block",
    padding: "0.2rem 0",
    fontSize: "0.825rem",
    lineHeight: 1.4,
    color: "var(--color-text-secondary)",
    textDecoration: "none",
    transition: "color 0.15s ease",
  },

  "& .toc-link:hover": {
    color: "var(--color-text-primary)",
  },

  "& .toc-link.active": {
    color: "var(--color-accent-primary)",
    fontWeight: 600,
  },
});

export default PageToc;
