import React from "react";

import styled from "@emotion/styled";

import { getHelpUiStrings } from "../helpLocales";
import { buildHelpHash, sanitizeHelpPath } from "../helpRouter";
import { findManifestTrail } from "../helpSearchIndex";
import type { HelpLanguage, HelpManifest, HelpManifestNode } from "../types";
import HelpSearch from "./helpSearch";

export type HelpSidebarProps = Omit<React.ComponentPropsWithoutRef<"aside">, "children"> & {
  manifest: HelpManifest;
  language: HelpLanguage;
  activePath: string;
  onNavigate?: () => void;
};

type SidebarBranchProps = {
  nodes: readonly HelpManifestNode[];
  depth: number;
  language: HelpLanguage;
  defaultLanguage: HelpLanguage;
  activePath: string;
  expandedIds: ReadonlySet<string>;
  onToggleExpand: (id: string) => void;
  onNavigate?: () => void;
};

function renderSidebarBranch({
  nodes,
  depth,
  language,
  defaultLanguage,
  activePath,
  expandedIds,
  onToggleExpand,
  onNavigate,
}: SidebarBranchProps): React.ReactNode {
  return (
    <ul className={depth === 0 ? "sidebar-tree root" : "sidebar-tree"}>
      {nodes.map((node) => {
        const title = node.title[language] || node.title[defaultLanguage] || node.id;
        const hasChildren = Boolean(node.children && node.children.length > 0);
        const isExpanded = expandedIds.has(node.id);
        const normalizedNodePath = node.path ? sanitizeHelpPath(node.path) : "";
        const isActive = Boolean(normalizedNodePath && normalizedNodePath === activePath);

        return (
          <li key={node.id} className="sidebar-item">
            <div
              className={isActive ? "sidebar-row active" : "sidebar-row"}
              style={{ paddingLeft: `${depth * 0.75 + 0.5}rem` }}
            >
              {hasChildren ? (
                <button
                  type="button"
                  className="sidebar-chevron-btn"
                  aria-expanded={isExpanded}
                  aria-label={title}
                  onClick={() => onToggleExpand(node.id)}
                >
                  <span className={isExpanded ? "sidebar-chevron open" : "sidebar-chevron"}>
                    ▸
                  </span>
                </button>
              ) : (
                <span className="sidebar-spacer" aria-hidden="true" />
              )}

              {normalizedNodePath ? (
                <a
                  className={isActive ? "sidebar-link active" : "sidebar-link"}
                  href={buildHelpHash({ language, path: normalizedNodePath })}
                  onClick={onNavigate}
                >
                  {title}
                </a>
              ) : (
                <button
                  type="button"
                  className="sidebar-group-label"
                  onClick={() => onToggleExpand(node.id)}
                >
                  {title}
                </button>
              )}
            </div>

            {hasChildren && isExpanded && node.children && renderSidebarBranch({
              nodes: node.children,
              depth: depth + 1,
              language,
              defaultLanguage,
              activePath,
              expandedIds,
              onToggleExpand,
              onNavigate,
            })}
          </li>
        );
      })}
    </ul>
  );
}

const HelpSidebar = styled(({
  manifest,
  language,
  activePath,
  onNavigate,
  ...other
}: HelpSidebarProps) => {
  const ui = React.useMemo(
    () => getHelpUiStrings(language),
    [language],
  );

  const [expandedIds, setExpandedIds] = React.useState<ReadonlySet<string>>(() => {
    const initial = new Set<string>();
    for (const node of manifest.tree) {
      initial.add(node.id);
    }
    for (const trailNode of findManifestTrail(manifest.tree, activePath)) {
      initial.add(trailNode.id);
    }
    return initial;
  });

  // Aktiven Pfad bei Navigation automatisch im Navigationsbaum aufklappen
  React.useEffect(
    () => {
      const trail = findManifestTrail(manifest.tree, activePath);
      if (trail.length === 0) {
        return;
      }

      setExpandedIds((prev) => {
        let changed = false;
        const next = new Set(prev);
        for (const node of trail) {
          if (!next.has(node.id)) {
            next.add(node.id);
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    },
    [manifest, activePath],
  );

  const handleToggleExpand = React.useCallback(
    (id: string) => {
      setExpandedIds((prev) => {
        const next = new Set(prev);
        if (next.has(id)) {
          next.delete(id);
        } else {
          next.add(id);
        }
        return next;
      });
    },
    [],
  );

  return (
    <aside data-component="HelpSidebar" aria-label={ui.sidebarLabel} {...other}>
      <HelpSearch manifest={manifest} language={language} onNavigate={onNavigate} />
      <nav aria-label={ui.sidebarLabel}>
        {renderSidebarBranch({
          nodes: manifest.tree,
          depth: 0,
          language,
          defaultLanguage: manifest.defaultLanguage,
          activePath,
          expandedIds,
          onToggleExpand: handleToggleExpand,
          onNavigate,
        })}
      </nav>
    </aside>
  );
})({
  display: "flex",
  flexDirection: "column",
  width: "100%",

  "& .sidebar-tree": {
    listStyle: "none",
    margin: 0,
    padding: 0,
  },

  "& .sidebar-item": {
    margin: "0.1rem 0",
  },

  "& .sidebar-row": {
    display: "flex",
    alignItems: "center",
    gap: "0.25rem",
    borderRadius: "0.375rem",
    transition: "background-color 0.15s ease",
  },

  "& .sidebar-row:hover": {
    backgroundColor: "var(--color-surface-hover)",
  },

  "& .sidebar-row.active": {
    backgroundColor: "var(--color-accent-tint)",
  },

  "& .sidebar-chevron-btn": {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: "1.35rem",
    height: "1.35rem",
    padding: 0,
    border: "none",
    borderRadius: "0.25rem",
    backgroundColor: "transparent",
    color: "var(--color-text-muted)",
    cursor: "pointer",
    flexShrink: 0,
  },

  "& .sidebar-chevron": {
    display: "inline-block",
    fontSize: "0.75rem",
    transition: "transform 0.15s ease",
  },

  "& .sidebar-chevron.open": {
    transform: "rotate(90deg)",
  },

  "& .sidebar-spacer": {
    width: "1.35rem",
    flexShrink: 0,
  },

  "& .sidebar-link, & .sidebar-group-label": {
    flex: 1,
    padding: "0.4rem 0.5rem 0.4rem 0.15rem",
    border: "none",
    backgroundColor: "transparent",
    color: "var(--color-text-secondary)",
    fontSize: "0.875rem",
    lineHeight: 1.35,
    textAlign: "left",
    textDecoration: "none",
    cursor: "pointer",
  },

  "& .sidebar-group-label": {
    fontWeight: 600,
    color: "var(--color-text-primary)",
  },

  "& .sidebar-link.active": {
    color: "var(--color-accent-primary)",
    fontWeight: 600,
  },
});

export default HelpSidebar;
