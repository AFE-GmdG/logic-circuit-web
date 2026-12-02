import React from "react";

import styled from "@emotion/styled";

import { getHelpUiStrings } from "../helpLocales";
import { buildHelpHash } from "../helpRouter";
import { loadLanguageSearchIndex, searchIndexedPages, type IndexedHelpPage } from "../helpSearchIndex";
import type { HelpLanguage, HelpManifest } from "../types";

export type HelpSearchProps = Omit<React.ComponentPropsWithoutRef<"div">, "children"> & {
  manifest: HelpManifest;
  language: HelpLanguage;
  onNavigate?: () => void;
};

const HelpSearch = styled(({
  manifest,
  language,
  onNavigate,
  ...other
}: HelpSearchProps) => {
  const [query, setQuery] = React.useState("");
  const [pages, setPages] = React.useState<readonly IndexedHelpPage[] | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  const ui = React.useMemo(
    () => getHelpUiStrings(language),
    [language],
  );

  // Bei Sprachwechsel geladenen Index zurücksetzen, damit er bei Bedarf in der neuen Sprache lädt
  React.useEffect(
    () => {
      setPages(null);
    },
    [language, manifest],
  );

  const ensureIndexLoaded = React.useCallback(
    () => {
      if (pages !== null || isLoading) {
        return;
      }

      setIsLoading(true);
      void loadLanguageSearchIndex(manifest, language)
        .then((loaded) => {
          setPages(loaded);
        })
        .catch(() => {
          setPages([]);
        })
        .finally(() => {
          setIsLoading(false);
        });
    },
    [
      pages,
      isLoading,
      manifest,
      language,
    ],
  );

  const hits = React.useMemo(
    () => (pages ? searchIndexedPages(pages, query) : []),
    [pages, query],
  );

  const trimmedQuery = query.trim();

  return (
    <div data-component="HelpSearch" {...other}>
      <div className="help-search-input-wrap">
        <input
          type="search"
          className="help-search-input"
          value={query}
          placeholder={ui.searchPlaceholder}
          aria-label={ui.searchPlaceholder}
          onFocus={ensureIndexLoaded}
          onChange={(event) => {
            ensureIndexLoaded();
            setQuery(event.target.value);
          }}
        />
        {query.length > 0 && (
          <button
            type="button"
            className="help-search-clear"
            aria-label={ui.searchClear}
            title={ui.searchClear}
            onClick={() => setQuery("")}
          >
            ×
          </button>
        )}
      </div>

      {trimmedQuery.length > 0 && (
        <div className="help-search-results" role="region" aria-label={ui.searchResultsLabel}>
          {isLoading && (
            <div className="help-search-status">{ui.searchLoading}</div>
          )}

          {!isLoading && hits.length === 0 && (
            <div className="help-search-status">{ui.searchNoResults}</div>
          )}

          {!isLoading && hits.length > 0 && (
            <ul className="help-search-list">
              {hits.map((hit) => (
                <li key={hit.path}>
                  <a
                    className="help-search-hit"
                    href={buildHelpHash({ language, path: hit.path })}
                    onClick={() => {
                      setQuery("");
                      onNavigate?.();
                    }}
                  >
                    <span className="help-search-hit-title">{hit.title}</span>
                    {hit.snippet && (
                      <span className="help-search-hit-snippet">{hit.snippet}</span>
                    )}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
})({
  position: "relative",
  marginBottom: "1rem",

  "& > .help-search-input-wrap": {
    position: "relative",
    display: "flex",
    alignItems: "center",
  },

  "& .help-search-input": {
    width: "100%",
    padding: "0.5rem 2rem 0.5rem 0.75rem",
    borderRadius: "0.375rem",
    border: "1px solid var(--color-border-strong)",
    backgroundColor: "var(--color-bg-base)",
    color: "var(--color-text-primary)",
    fontSize: "0.875rem",
    outline: "none",
  },

  "& .help-search-input:focus": {
    borderColor: "var(--color-accent-primary)",
  },

  "& .help-search-clear": {
    position: "absolute",
    right: "0.35rem",
    width: "1.5rem",
    height: "1.5rem",
    border: "none",
    borderRadius: "0.25rem",
    backgroundColor: "transparent",
    color: "var(--color-text-muted)",
    fontSize: "1rem",
    lineHeight: 1,
    cursor: "pointer",
  },

  "& .help-search-clear:hover": {
    backgroundColor: "var(--color-surface-hover)",
    color: "var(--color-text-primary)",
  },

  "& > .help-search-results": {
    marginTop: "0.5rem",
    maxHeight: "22rem",
    overflowY: "auto",
    borderRadius: "0.375rem",
    border: "1px solid var(--color-border-strong)",
    backgroundColor: "var(--color-bg-elevated)",
  },

  "& .help-search-status": {
    padding: "0.75rem",
    fontSize: "0.85rem",
    color: "var(--color-text-secondary)",
  },

  "& .help-search-list": {
    listStyle: "none",
    margin: 0,
    padding: "0.25rem",
  },

  "& .help-search-hit": {
    display: "flex",
    flexDirection: "column",
    gap: "0.2rem",
    padding: "0.55rem 0.65rem",
    borderRadius: "0.25rem",
    textDecoration: "none",
  },

  "& .help-search-hit:hover": {
    backgroundColor: "var(--color-surface-hover)",
  },

  "& .help-search-hit-title": {
    fontSize: "0.875rem",
    fontWeight: 600,
    color: "var(--color-accent-primary)",
  },

  "& .help-search-hit-snippet": {
    fontSize: "0.78rem",
    lineHeight: 1.4,
    color: "var(--color-text-secondary)",
  },
});

export default HelpSearch;
