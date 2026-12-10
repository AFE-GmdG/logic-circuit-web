import React from "react";

import styled from "@emotion/styled";

import { getHelpUiStrings } from "../helpLocales";
import type { MarkdownPluginProps } from "./pluginRegistry";
import { useQuestAssetContext } from "../quests/questAssetContext";
import { computePackageHash } from "../quests/questHash";
import { loadQuestBundle, resolveQuestLocalizedText } from "../quests/questLoader";

import QuestOverviewWidget, { type QuestOverviewItem } from "../components/questOverviewWidget";

export type QuestOverviewPluginProps = Omit<React.ComponentPropsWithoutRef<"div">, "children"> & MarkdownPluginProps;

type OverviewLoadState =
  | { kind: "loading" }
  | { kind: "ready"; items: QuestOverviewItem[]; packageHash: string }
  | { kind: "error"; message: string };

function parseOverviewEntries(rawContent: string): Array<{ questPath: string; docPath: string }> {
  const entries: Array<{ questPath: string; docPath: string }> = [];
  for (const rawLine of rawContent.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }
    const separator = trimmed.indexOf("|");
    if (separator > 0) {
      const questPath = trimmed.slice(0, separator).trim();
      const docPath = trimmed.slice(separator + 1).trim();
      if (questPath && docPath) {
        entries.push({ questPath, docPath });
      }
      continue;
    }
    const questPath = trimmed;
    const baseName = questPath.replace(/^quests\//, "").replace(/\.quest\.json$/i, "");
    entries.push({
      questPath,
      docPath: `quests/${baseName}`,
    });
  }
  return entries;
}

const QuestOverviewPlugin = styled(({
  language: _language,
  rawContent,
  params: _params,
  helpLanguage,
  currentDocPath: _currentDocPath,
  ...other
}: QuestOverviewPluginProps) => {
  const ui = getHelpUiStrings(helpLanguage);
  const { resolver, externalPackage } = useQuestAssetContext();
  const [loadState, setLoadState] = React.useState<OverviewLoadState>({ kind: "loading" });

  const entries = React.useMemo(
    () => parseOverviewEntries(rawContent),
    [rawContent],
  );

  React.useEffect(
    () => {
      if (entries.length === 0) {
        setLoadState({ kind: "ready", items: [], packageHash: "" });
        return undefined;
      }

      let cancelled = false;
      setLoadState({ kind: "loading" });

      void Promise.all(
        entries.map(async ({ questPath, docPath }): Promise<QuestOverviewItem> => {
          const bundle = await loadQuestBundle(questPath, resolver);
          return {
            id: bundle.quest.id,
            docPath,
            difficulty: bundle.quest.difficulty,
            title: bundle.quest.title,
            summary: bundle.quest.summary,
            parGates: bundle.quest.constraints?.parGates,
            questPath,
            questHash: bundle.questHash,
            quest: bundle.quest,
            starterCircuitText: bundle.starterCircuitText,
          };
        }),
      )
        .then((items) => {
          if (!cancelled) {
            const packageHash = externalPackage?.packageHash ?? computePackageHash(
              items.map((item) => ({
                path: item.questPath ?? item.docPath,
                questHash: item.questHash ?? "",
              })),
            );
            setLoadState({ kind: "ready", items, packageHash });
          }
        })
        .catch((error: unknown) => {
          if (!cancelled) {
            setLoadState({
              kind: "error",
              message: error instanceof Error ? error.message : String(error),
            });
          }
        });

      return () => {
        cancelled = true;
      };
    },
    [entries, resolver],
  );

  if (loadState.kind === "loading") {
    return (
      <div data-component="QuestOverviewPlugin" className="quest-overview-status" role="status" {...other}>
        {ui.questOverviewLoading}
      </div>
    );
  }

  if (loadState.kind === "error") {
    return (
      <div data-component="QuestOverviewPlugin" className="quest-overview-status error" role="alert" {...other}>
        {`${ui.questOverviewError}: ${loadState.message}`}
      </div>
    );
  }

  const packageTitle = externalPackage
    ? resolveQuestLocalizedText(externalPackage.title, helpLanguage)
    : helpLanguage === "de"
      ? "Schaltungs-Quests"
      : "Circuit Quests";

  return (
    <div data-component="QuestOverviewPlugin" {...other}>
      <QuestOverviewWidget
        items={loadState.items}
        helpLanguage={helpLanguage}
        packageHash={loadState.packageHash}
        packageTitle={packageTitle}
      />
    </div>
  );
})({
  "& > .quest-overview-status": {
    padding: "0.85rem 1rem",
    borderRadius: "0.5rem",
    border: "1px solid var(--color-border-subtle)",
    backgroundColor: "var(--color-bg-panel)",
    color: "var(--color-text-secondary)",
    fontSize: "0.85rem",

    "&.error": {
      borderColor: "var(--color-status-stopped)",
      backgroundColor: "var(--color-error-bg)",
      color: "var(--color-status-stopped)",
    },
  },
});

export default QuestOverviewPlugin;
