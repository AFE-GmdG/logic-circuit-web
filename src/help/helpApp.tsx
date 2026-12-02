import React from "react";

import styled from "@emotion/styled";

import { findFirstManifestPath, HelpDocumentNotFoundError, loadHelpDocument, loadHelpManifest } from "./helpLoader";
import { getHelpUiStrings } from "./helpLocales";
import { buildHelpHash, parseHelpHash, resolveInitialHelpLanguage } from "./helpRouter";
import { extractMarkdownHeadings, findManifestTrail, getAdjacentManifestNodes } from "./helpSearchIndex";
import type { HelpDocumentResult, HelpLanguage, HelpManifest, HelpRoute } from "./types";

import HelpBreadcrumbs from "./components/helpBreadcrumbs";
import HelpLanguageSwitcher from "./components/helpLanguageSwitcher";
import HelpPrevNext from "./components/helpPrevNext";
import HelpSidebar from "./components/helpSidebar";
import MarkdownRenderer from "./components/markdownRenderer";
import PageToc from "./components/pageToc";

export type HelpAppProps = React.ComponentPropsWithoutRef<"div">;

type LoadState =
  | { kind: "loading" }
  | { kind: "ready"; document: HelpDocumentResult }
  | { kind: "manifestError"; message: string }
  | { kind: "notFound"; requestedPath: string };

const HelpApp = styled(({ ...other }: HelpAppProps) => {
  const [language, setLanguage] = React.useState<HelpLanguage>(() => resolveInitialHelpLanguage());
  const [route, setRoute] = React.useState<HelpRoute>(() => (
    typeof window !== "undefined" ? parseHelpHash(window.location.hash) : { path: "" }
  ));
  const [manifest, setManifest] = React.useState<HelpManifest | null>(null);
  const [reloadNonce, setReloadNonce] = React.useState(0);
  const [loadState, setLoadState] = React.useState<LoadState>({ kind: "loading" });
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = React.useState(false);

  const ui = React.useMemo(
    () => getHelpUiStrings(language),
    [language],
  );

  // Dokumenttitel und lang-Attribut synchron zur gewählten Hilfesprache halten
  React.useEffect(
    () => {
      if (typeof document !== "undefined") {
        document.documentElement.lang = language;
        document.title = ui.documentTitle;
      }
    },
    [language, ui.documentTitle],
  );

  // Hash-Änderungen (Browser-Vor/Zurück oder direkte Deep-Links) verfolgen
  React.useEffect(
    () => {
      if (typeof window === "undefined") {
        return undefined;
      }

      const handleHashChange = () => {
        const nextRoute = parseHelpHash(window.location.hash);
        setRoute(nextRoute);
        if (nextRoute.language) {
          setLanguage(nextRoute.language);
        }
        setIsMobileSidebarOpen(false);
      };

      window.addEventListener("hashchange", handleHashChange);
      return () => {
        window.removeEventListener("hashchange", handleHashChange);
      };
    },
    [],
  );

  // Manifest einmalig (oder bei manuellem Retry) laden
  React.useEffect(
    () => {
      let cancelled = false;
      setLoadState({ kind: "loading" });

      void loadHelpManifest()
        .then((loadedManifest) => {
          if (cancelled) {
            return;
          }
          setManifest(loadedManifest);
        })
        .catch((error: unknown) => {
          if (cancelled) {
            return;
          }
          const message = error instanceof Error ? error.message : String(error);
          setLoadState({ kind: "manifestError", message });
        });

      return () => {
        cancelled = true;
      };
    },
    [reloadNonce],
  );

  const activePath = React.useMemo(
    () => {
      if (route.path) {
        return route.path;
      }
      if (!manifest) {
        return "";
      }
      return manifest.defaultPath || findFirstManifestPath(manifest.tree) || "";
    },
    [route.path, manifest],
  );

  // Aktuelles Markdown-Dokument statisch nachladen
  React.useEffect(
    () => {
      if (!manifest || !activePath) {
        return undefined;
      }

      let cancelled = false;
      setLoadState({ kind: "loading" });

      void loadHelpDocument(activePath, language, manifest.defaultLanguage)
        .then((documentResult) => {
          if (cancelled) {
            return;
          }
          setLoadState({ kind: "ready", document: documentResult });
        })
        .catch((error: unknown) => {
          if (cancelled) {
            return;
          }
          const requestedPath = error instanceof HelpDocumentNotFoundError ? error.requestedPath : activePath;
          setLoadState({ kind: "notFound", requestedPath });
        });

      return () => {
        cancelled = true;
      };
    },
    [
      manifest,
      activePath,
      language,
      reloadNonce,
    ],
  );

  const headings = React.useMemo(
    () => (loadState.kind === "ready" ? extractMarkdownHeadings(loadState.document.markdown) : []),
    [loadState],
  );

  const breadcrumbTrail = React.useMemo(
    () => (manifest && activePath ? findManifestTrail(manifest.tree, activePath) : []),
    [manifest, activePath],
  );

  const adjacentNodes = React.useMemo(
    () => (manifest && activePath ? getAdjacentManifestNodes(manifest.tree, activePath) : { prev: null, next: null }),
    [manifest, activePath],
  );

  const handleLanguageSwitch = React.useCallback(
    (nextLanguage: HelpLanguage) => {
      setLanguage(nextLanguage);
      if (typeof window !== "undefined") {
        const nextHash = buildHelpHash({
          language: nextLanguage,
          path: activePath,
          anchor: route.anchor,
        });
        if (window.location.hash !== nextHash) {
          window.location.hash = nextHash;
        }
      }
    },
    [activePath, route.anchor],
  );

  const handleGoHome = React.useCallback(
    () => {
      const targetPath = manifest?.defaultPath || findFirstManifestPath(manifest?.tree ?? []) || "";
      if (typeof window !== "undefined") {
        window.location.hash = buildHelpHash({
          language,
          path: targetPath,
        });
      }
    },
    [manifest, language],
  );

  const handleRetry = React.useCallback(
    () => {
      setReloadNonce((prev) => prev + 1);
    },
    [],
  );

  const handleCloseMobileSidebar = React.useCallback(
    () => {
      setIsMobileSidebarOpen(false);
    },
    [],
  );

  return (
    <div data-component="HelpApp" {...other}>
      <header className="help-header">
        <div className="help-header-inner">
          <div className="help-brand">
            {manifest && (
              <button
                type="button"
                className="help-sidebar-toggle"
                aria-label={ui.sidebarToggle}
                aria-expanded={isMobileSidebarOpen}
                onClick={() => setIsMobileSidebarOpen((prev) => !prev)}
              >
                ☰
              </button>
            )}
            <span className="help-brand-title">{ui.brandTitle}</span>
            <span className="help-badge">{ui.helpBadge}</span>
          </div>

          <div className="help-header-actions">
            <HelpLanguageSwitcher
              language={language}
              onSelectLanguage={handleLanguageSwitch}
            />

            <a className="help-back-link" href="./index.html">
              {ui.backToApp}
            </a>
          </div>
        </div>
      </header>

      <div className="help-layout">
        {manifest && (
          <>
            {isMobileSidebarOpen && (
              <div
                className="help-drawer-backdrop"
                aria-hidden="true"
                onClick={handleCloseMobileSidebar}
              />
            )}
            <div className={isMobileSidebarOpen ? "help-sidebar-slot open" : "help-sidebar-slot"}>
              <div className="help-sidebar-drawer-header">
                <span>{ui.sidebarLabel}</span>
                <button
                  type="button"
                  className="help-sidebar-close"
                  aria-label={ui.sidebarClose}
                  onClick={handleCloseMobileSidebar}
                >
                  ×
                </button>
              </div>
              <HelpSidebar
                manifest={manifest}
                language={language}
                activePath={activePath}
                onNavigate={handleCloseMobileSidebar}
              />
            </div>
          </>
        )}

        <main className="help-main">
          {loadState.kind === "loading" && (
            <div className="help-status-card" role="status">
              {ui.loadingDocument}
            </div>
          )}

          {loadState.kind === "manifestError" && (
            <div className="help-status-card error" role="alert">
              <h1>{ui.manifestErrorTitle}</h1>
              <p>{ui.manifestErrorBody}</p>
              <p className="help-status-detail">{loadState.message}</p>
              <button type="button" className="help-action-btn" onClick={handleRetry}>
                {ui.retryButton}
              </button>
            </div>
          )}

          {loadState.kind === "notFound" && (
            <div className="help-status-card error" role="alert">
              <h1>{ui.notFoundTitle}</h1>
              <p>{ui.notFoundBody}</p>
              <p className="help-status-detail">
                {ui.requestedPathLabel}: <code>{loadState.requestedPath}</code>
              </p>
              <div className="help-status-actions">
                <button type="button" className="help-action-btn" onClick={handleGoHome}>
                  {ui.homeButton}
                </button>
                <button type="button" className="help-action-btn secondary" onClick={handleRetry}>
                  {ui.retryButton}
                </button>
              </div>
            </div>
          )}

          {loadState.kind === "ready" && (
            <article className="help-article">
              {manifest && (
                <HelpBreadcrumbs
                  trail={breadcrumbTrail}
                  language={language}
                  defaultLanguage={manifest.defaultLanguage}
                />
              )}

              {loadState.document.isFallback && (
                <div className="help-fallback-banner" role="note">
                  {ui.fallbackNotice}
                </div>
              )}

              <MarkdownRenderer
                markdown={loadState.document.markdown}
                helpLanguage={language}
                currentDocPath={loadState.document.path}
                anchor={route.anchor}
              />

              {manifest && (
                <HelpPrevNext
                  prevNode={adjacentNodes.prev}
                  nextNode={adjacentNodes.next}
                  language={language}
                  defaultLanguage={manifest.defaultLanguage}
                />
              )}
            </article>
          )}
        </main>

        <div className="help-toc-slot">
          {loadState.kind === "ready" && (
            <PageToc
              headings={headings}
              language={language}
              currentDocPath={loadState.document.path}
              activeAnchor={route.anchor}
            />
          )}
        </div>
      </div>
    </div>
  );
})({
  display: "flex",
  flexDirection: "column",
  minHeight: "100vh",
  fontSize: "1rem",
  backgroundColor: "var(--color-bg-base)",
  color: "var(--color-text-primary)",

  "& > .help-header": {
    position: "sticky",
    top: 0,
    zIndex: 20,
    backgroundColor: "var(--color-bg-surface)",
    borderBottom: "1px solid var(--color-border-subtle)",
  },

  "& > .help-header > .help-header-inner": {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "1rem",
    width: "100%",
    maxWidth: "100%",
    margin: "0 auto",
    padding: "0.75rem 1.5rem",
  },

  "& > .help-header .help-brand": {
    display: "flex",
    alignItems: "center",
    gap: "0.625rem",
  },

  "& > .help-header .help-sidebar-toggle": {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: "2rem",
    height: "2rem",
    border: "1px solid var(--color-border-strong)",
    borderRadius: "0.375rem",
    backgroundColor: "var(--color-bg-elevated)",
    color: "var(--color-text-primary)",
    fontSize: "1rem",
    cursor: "pointer",
  },

  "& > .help-header .help-brand-title": {
    fontSize: "1.05rem",
    fontWeight: 600,
    color: "var(--color-text-primary)",
  },

  "& > .help-header .help-badge": {
    padding: "0.15rem 0.5rem",
    borderRadius: "0.375rem",
    backgroundColor: "var(--color-accent-primary-bg)",
    border: "1px solid var(--color-accent-tint-strong)",
    color: "var(--color-accent-primary)",
    fontSize: "0.75rem",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.04em",
  },

  "& > .help-header .help-header-actions": {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
  },

  "& > .help-header .help-back-link": {
    padding: "0.4rem 0.85rem",
    borderRadius: "0.375rem",
    border: "1px solid var(--color-border-strong)",
    backgroundColor: "var(--color-bg-elevated)",
    color: "var(--color-text-primary)",
    textDecoration: "none",
    fontSize: "0.85rem",
    fontWeight: 500,
    transition: "background-color 0.15s ease, border-color 0.15s ease",
  },

  "& > .help-header .help-back-link:hover": {
    backgroundColor: "var(--color-surface-hover)",
    borderColor: "var(--color-accent-primary)",
  },

  "& > .help-layout": {
    flex: 1,
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    width: "100%",
    maxWidth: "100%",
    margin: "0 auto",
    padding: "1.5rem 1.5rem 3rem",
    gap: "2rem",
  },

  "& > .help-layout > .help-drawer-backdrop": {
    position: "fixed",
    inset: 0,
    zIndex: 29,
    backgroundColor: "rgba(0, 0, 0, 0.55)",
  },

  "& > .help-layout > .help-sidebar-slot": {
    position: "fixed",
    top: 0,
    left: 0,
    bottom: 0,
    zIndex: 30,
    width: "18rem",
    maxWidth: "85vw",
    padding: "1rem",
    backgroundColor: "var(--color-bg-surface)",
    borderRight: "1px solid var(--color-border-subtle)",
    overflowY: "auto",
    transform: "translateX(-100%)",
    transition: "transform 0.2s ease",
  },

  "& > .help-layout > .help-sidebar-slot.open": {
    transform: "translateX(0)",
  },

  "& > .help-layout > .help-sidebar-slot > .help-sidebar-drawer-header": {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "0.75rem",
    paddingBottom: "0.5rem",
    borderBottom: "1px solid var(--color-border-subtle)",
    fontSize: "0.9rem",
    fontWeight: 600,
  },

  "& > .help-layout > .help-sidebar-slot .help-sidebar-close": {
    border: "none",
    backgroundColor: "transparent",
    color: "var(--color-text-secondary)",
    fontSize: "1.25rem",
    lineHeight: 1,
    cursor: "pointer",
  },

  "& > .help-layout > .help-toc-slot": {
    display: "none",
  },

  "& > .help-layout > .help-main": {
    minWidth: 0,
    width: "100%",
  },

  "& > .help-layout > .help-main > .help-status-card": {
    maxWidth: "72rem",
    margin: "0 auto",
    padding: "1.5rem",
    borderRadius: "0.5rem",
    backgroundColor: "var(--color-bg-surface)",
    border: "1px solid var(--color-border-subtle)",
    color: "var(--color-text-secondary)",
  },

  "& > .help-layout > .help-main > .help-status-card.error": {
    borderColor: "var(--color-error-border)",
    backgroundColor: "var(--color-error-bg)",
    color: "var(--color-error-text-soft)",
  },

  "& > .help-layout > .help-main > .help-status-card > h1": {
    margin: "0 0 0.5rem",
    fontSize: "1.25rem",
    color: "var(--color-text-primary)",
  },

  "& > .help-layout > .help-main > .help-status-card > p": {
    margin: "0 0 0.75rem",
    lineHeight: 1.6,
  },

  "& > .help-layout > .help-main > .help-status-card > .help-status-detail": {
    fontSize: "0.875rem",
    color: "var(--color-text-secondary)",
  },

  "& > .help-layout > .help-main > .help-status-card .help-status-actions": {
    display: "flex",
    gap: "0.75rem",
    marginTop: "1rem",
  },

  "& > .help-layout > .help-main > .help-status-card .help-action-btn": {
    padding: "0.45rem 0.9rem",
    borderRadius: "0.375rem",
    border: "1px solid var(--color-accent-primary)",
    backgroundColor: "var(--color-accent-primary)",
    color: "var(--color-text-on-accent)",
    fontSize: "0.875rem",
    fontWeight: 600,
    cursor: "pointer",
  },

  "& > .help-layout > .help-main > .help-status-card .help-action-btn.secondary": {
    backgroundColor: "var(--color-bg-elevated)",
    borderColor: "var(--color-border-strong)",
    color: "var(--color-text-primary)",
  },

  "& > .help-layout > .help-main > .help-article": {
    maxWidth: "72rem",
    margin: "0 auto",
  },

  "& > .help-layout > .help-main > .help-article > .help-fallback-banner": {
    marginBottom: "1.25rem",
    padding: "0.75rem 1rem",
    borderRadius: "0.375rem",
    backgroundColor: "var(--color-warning-bg)",
    border: "1px solid var(--color-warning-border)",
    color: "var(--color-warning)",
    fontSize: "0.9rem",
  },

  "@media (min-width: 1280px)": {
    fontSize: "1.125rem",

    "& > .help-header .help-sidebar-toggle": {
      display: "none",
    },

    "& > .help-header > .help-header-inner": {
      maxWidth: "90rem",
    },

    "& > .help-layout": {
      maxWidth: "90rem",
      gridTemplateColumns: "17rem minmax(0, 1fr)",
      alignItems: "start",
    },

    "& > .help-layout > .help-drawer-backdrop": {
      display: "none",
    },

    "& > .help-layout > .help-sidebar-slot": {
      position: "sticky",
      top: "4.75rem",
      bottom: "auto",
      zIndex: 1,
      width: "auto",
      maxWidth: "none",
      maxHeight: "calc(100vh - 5.75rem)",
      padding: "0 1rem 1rem 0",
      backgroundColor: "transparent",
      borderRight: "1px solid var(--color-border-subtle)",
      transform: "none",
    },

    "& > .help-layout > .help-sidebar-slot > .help-sidebar-drawer-header": {
      display: "none",
    },
  },

  "@media (min-width: 1920px)": {
    fontSize: "1.25rem",

    "& > .help-header > .help-header-inner": {
      maxWidth: "106rem",
    },

    "& > .help-layout": {
      maxWidth: "106rem",
      gridTemplateColumns: "17rem minmax(0, 1fr) 15rem",
    },

    "& > .help-layout > .help-toc-slot": {
      display: "block",
      position: "sticky",
      top: "4.75rem",
      maxHeight: "calc(100vh - 5.75rem)",
      overflowY: "auto",
    },
  },

  "@media (min-width: 2560px)": {
    fontSize: "1.3125rem",

    "& > .help-header > .help-header-inner": {
      maxWidth: "112.5rem",
    },

    "& > .help-layout": {
      maxWidth: "112.5rem",
    },
  },
});

export default HelpApp;
