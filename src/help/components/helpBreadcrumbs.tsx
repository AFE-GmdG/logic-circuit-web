import React from "react";

import styled from "@emotion/styled";

import { getHelpUiStrings } from "../helpLocales";
import { buildHelpHash, sanitizeHelpPath } from "../helpRouter";
import type { HelpLanguage, HelpManifestNode } from "../types";

export type HelpBreadcrumbsProps = Omit<React.ComponentPropsWithoutRef<"nav">, "children"> & {
  trail: readonly HelpManifestNode[];
  language: HelpLanguage;
  defaultLanguage: HelpLanguage;
};

const HelpBreadcrumbs = styled(({
  trail,
  language,
  defaultLanguage,
  ...other
}: HelpBreadcrumbsProps) => {
  const ui = React.useMemo(
    () => getHelpUiStrings(language),
    [language],
  );

  if (trail.length === 0) {
    return null;
  }

  return (
    <nav data-component="HelpBreadcrumbs" aria-label={ui.breadcrumbsLabel} {...other}>
      {trail.map((node, index) => {
        const title = node.title[language] || node.title[defaultLanguage] || node.id;
        const isLast = index === trail.length - 1;
        const normalizedPath = node.path ? sanitizeHelpPath(node.path) : "";

        return (
          <React.Fragment key={node.id}>
            {index > 0 && (
              <span className="breadcrumb-sep" aria-hidden="true">/</span>
            )}
            {normalizedPath && !isLast ? (
              <a
                className="breadcrumb-link"
                href={buildHelpHash({ language, path: normalizedPath })}
              >
                {title}
              </a>
            ) : (
              <span className={isLast ? "breadcrumb-current" : "breadcrumb-group"}>
                {title}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
})({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "0.45rem",
  marginBottom: "1rem",
  fontSize: "0.85rem",
  color: "var(--color-text-muted)",

  "& > .breadcrumb-sep": {
    color: "var(--color-border-strong)",
  },

  "& > .breadcrumb-link": {
    color: "var(--color-text-secondary)",
    textDecoration: "none",
  },

  "& > .breadcrumb-link:hover": {
    color: "var(--color-accent-primary)",
    textDecoration: "underline",
  },

  "& > .breadcrumb-current": {
    color: "var(--color-text-primary)",
    fontWeight: 500,
  },
});

export default HelpBreadcrumbs;
