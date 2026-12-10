import React from "react";

import styled from "@emotion/styled";

import { getHelpUiStrings } from "../helpLocales";
import { resolveQuestLocalizedText } from "../quests/questLoader";
import { loadQuestProgress, resetQuestProgressForIds } from "../quests/questProgress";
import type { QuestSubmissionDescriptor } from "../quests/questSubmissionArchive";
import type {
  QuestDefinition,
  QuestDifficulty,
  QuestLocalizedText,
  QuestProgressMap,
} from "../quests/questTypes";
import {
  deleteQuestWorkStates,
  loadQuestWorkStates,
  QUEST_WORKSTATE_CHANGED_EVENT,
  type QuestWorkStateMap,
} from "../quests/questWorkState";
import type { HelpLanguage } from "../types";
import QuestSubmissionPanel from "./questSubmissionPanel";

export type QuestOverviewItem = {
  id: string;
  docPath: string;
  difficulty: QuestDifficulty;
  title: QuestLocalizedText;
  summary: QuestLocalizedText;
  parGates?: number;
  questPath?: string;
  questHash?: string;
  quest?: QuestDefinition;
  starterCircuitText?: string;
};

export type QuestOverviewWidgetProps = Omit<React.ComponentPropsWithoutRef<"section">, "children"> & {
  items: readonly QuestOverviewItem[];
  helpLanguage: HelpLanguage;
  initialProgress?: QuestProgressMap;
  packageHash?: string;
  packageTitle?: string;
};

function getDifficultyLabel(
  difficulty: QuestDifficulty,
  strings: ReturnType<typeof getHelpUiStrings>,
): string {
  if (difficulty === "beginner") {
    return strings.questDifficultyBeginner;
  }
  if (difficulty === "intermediate") {
    return strings.questDifficultyIntermediate;
  }
  if (difficulty === "pro") {
    return strings.questDifficultyPro;
  }
  return strings.questDifficultyMaster;
}

const QuestOverviewWidget = styled(({
  items,
  helpLanguage,
  initialProgress,
  packageHash,
  packageTitle,
  ...other
}: QuestOverviewWidgetProps) => {
  const strings = getHelpUiStrings(helpLanguage);
  const [progress, setProgress] = React.useState<QuestProgressMap>(
    () => initialProgress ?? loadQuestProgress(),
  );
  const [workStates, setWorkStates] = React.useState<QuestWorkStateMap>(() => loadQuestWorkStates());
  const [confirmingReset, setConfirmingReset] = React.useState(false);

  React.useEffect(
    () => {
      const refresh = () => {
        setProgress(loadQuestProgress());
        setWorkStates(loadQuestWorkStates());
      };
      window.addEventListener("lcw-quest-progress-changed", refresh);
      window.addEventListener(QUEST_WORKSTATE_CHANGED_EVENT, refresh);
      window.addEventListener("storage", refresh);
      return () => {
        window.removeEventListener("lcw-quest-progress-changed", refresh);
        window.removeEventListener(QUEST_WORKSTATE_CHANGED_EVENT, refresh);
        window.removeEventListener("storage", refresh);
      };
    },
    [],
  );

  const descriptors = React.useMemo<QuestSubmissionDescriptor[]>(
    () => items
      .filter((item): item is QuestOverviewItem & {
        questPath: string;
        questHash: string;
        quest: QuestDefinition;
        starterCircuitText: string;
      } => Boolean(item.questPath && item.questHash && item.quest && item.starterCircuitText !== undefined))
      .map((item) => ({
        questId: item.id,
        questPath: item.questPath,
        docPath: item.docPath,
        questHash: item.questHash,
        quest: item.quest,
        starterCircuitText: item.starterCircuitText,
      })),
    [items],
  );

  const solvedCount = items.filter((item) => progress[item.id]?.solved).length;
  const savedWorkStateCount = items.filter(
    (item) => Boolean(item.questHash && workStates[item.questHash]),
  ).length;
  const parCount = items.filter((item) => progress[item.id]?.parAchieved).length;
  const percent = items.length > 0 ? Math.round((solvedCount / items.length) * 100) : 0;

  const handleConfirmReset = React.useCallback(
    () => {
      const updated = resetQuestProgressForIds(items.map((item) => item.id));
      const hashes = items
        .map((item) => item.questHash)
        .filter((hash): hash is string => Boolean(hash));
      const updatedWorkStates = deleteQuestWorkStates(hashes);
      setProgress(updated);
      setWorkStates(updatedWorkStates);
      setConfirmingReset(false);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("lcw-quest-progress-changed"));
      }
    },
    [items],
  );

  return (
    <section
      data-component="QuestOverviewWidget"
      aria-label={strings.questOverviewProgress}
      {...other}
    >
      <div className="quest-overview-summary">
        <div className="quest-overview-stats">
          <div className="quest-overview-metrics">
            <span className="quest-overview-count">
              {`${solvedCount} / ${items.length} ${strings.questOverviewProgress}`}
            </span>
            {parCount > 0 && (
              <span className="quest-overview-par">
                {`★ ${parCount} ${strings.questOverviewParCount}`}
              </span>
            )}
          </div>
          {(solvedCount > 0 || savedWorkStateCount > 0) && (
            <div className="quest-overview-actions">
              {!confirmingReset ? (
                <button
                  type="button"
                  className="quest-reset-btn"
                  onClick={() => setConfirmingReset(true)}
                >
                  {strings.questOverviewReset}
                </button>
              ) : (
                <>
                  <span className="quest-reset-warning" role="alert">
                    {strings.questOverviewResetWarning}
                  </span>
                  <button
                    type="button"
                    className="quest-reset-btn danger"
                    onClick={handleConfirmReset}
                  >
                    {strings.questOverviewResetConfirm}
                  </button>
                  <button
                    type="button"
                    className="quest-reset-btn"
                    onClick={() => setConfirmingReset(false)}
                  >
                    {strings.questOverviewResetCancel}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
        <div className="quest-overview-bar" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
          <div className="quest-overview-bar-fill" style={{ width: `${percent}%` }} />
        </div>
      </div>

      {packageHash && descriptors.length > 0 && (
        <QuestSubmissionPanel
          descriptors={descriptors}
          packageHash={packageHash}
          packageTitle={packageTitle}
          helpLanguage={helpLanguage}
        />
      )}

      <div className="quest-overview-grid">
        {items.map((item) => {
          const entry = progress[item.id];
          const isSolved = Boolean(entry?.solved);
          const isPar = Boolean(entry?.parAchieved);
          const hasWorkState = Boolean(item.questHash && workStates[item.questHash]);

          return (
            <a
              key={item.id}
              href={`#/${helpLanguage}/${item.docPath}`}
              className="quest-card"
              data-solved={isSolved ? "true" : "false"}
            >
              <div className="quest-card-top">
                <span className={`quest-difficulty-badge ${item.difficulty}`}>
                  {getDifficultyLabel(item.difficulty, strings)}
                </span>
                <span className="quest-card-status">
                  {hasWorkState && !isSolved && (
                    <span className="quest-card-workstate">
                      {strings.questWorkStateSavedBadge}
                    </span>
                  )}
                  {isPar && <span className="quest-card-par" title={strings.questParBadge}>★</span>}
                  {isSolved && (
                    <span className="quest-card-solved">
                      {`✓ ${strings.questOverviewSolved}`}
                    </span>
                  )}
                </span>
              </div>
              <div className="quest-card-title">{resolveQuestLocalizedText(item.title, helpLanguage)}</div>
              <div className="quest-card-summary">{resolveQuestLocalizedText(item.summary, helpLanguage)}</div>
              <div className="quest-card-footer">
                {item.parGates !== undefined && (
                  <span className="quest-card-par-hint">
                    {`${strings.questParLabel} ≤ ${item.parGates}`}
                  </span>
                )}
                <span className="quest-card-cta">{`${strings.questOverviewOpen} →`}</span>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
})({
  display: "flex",
  flexDirection: "column",
  gap: "1rem",
  margin: "1rem 0",

  "& > .quest-overview-summary": {
    display: "flex",
    flexDirection: "column",
    gap: "0.45rem",
    padding: "0.75rem 0.9rem",
    borderRadius: "0.5rem",
    border: "1px solid var(--color-border-subtle)",
    backgroundColor: "var(--color-bg-panel)",

    "& > .quest-overview-stats": {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "0.75rem",
      fontSize: "0.85rem",
      fontWeight: 600,

      "& > .quest-overview-metrics": {
        display: "inline-flex",
        alignItems: "center",
        gap: "0.75rem",

        "& > .quest-overview-par": {
          color: "var(--color-library-accent)",
        },
      },

      "& > .quest-overview-actions": {
        display: "inline-flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: "0.4rem",

        "& > .quest-reset-warning": {
          fontSize: "0.74rem",
          fontWeight: 500,
          color: "var(--color-status-stopped)",
        },

        "& > .quest-reset-btn": {
          padding: "0.22rem 0.6rem",
          borderRadius: "0.35rem",
          border: "1px solid var(--color-border-subtle)",
          backgroundColor: "var(--color-bg-surface)",
          color: "var(--color-text-secondary)",
          fontSize: "0.75rem",
          fontWeight: 600,
          cursor: "pointer",

          "&:hover": {
            borderColor: "var(--color-border-strong)",
            color: "var(--color-text-primary)",
          },

          "&.danger": {
            borderColor: "var(--color-status-stopped)",
            backgroundColor: "var(--color-error-bg)",
            color: "var(--color-status-stopped)",
          },
        },
      },
    },

    "& > .quest-overview-bar": {
      height: "0.5rem",
      borderRadius: "999px",
      backgroundColor: "var(--color-bg-surface)",
      border: "1px solid var(--color-border-subtle)",
      overflow: "hidden",

      "& > .quest-overview-bar-fill": {
        height: "100%",
        backgroundColor: "var(--color-status-running)",
        transition: "width 0.2s ease",
      },
    },
  },

  "& > .quest-overview-grid": {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(16rem, 1fr))",
    gap: "0.75rem",

    "& > .quest-card": {
      display: "flex",
      flexDirection: "column",
      gap: "0.45rem",
      padding: "0.8rem 0.9rem",
      borderRadius: "0.5rem",
      border: "1px solid var(--color-border-subtle)",
      backgroundColor: "var(--color-bg-surface)",
      color: "inherit",
      textDecoration: "none",
      transition: "border-color 0.15s ease, transform 0.15s ease",

      "&:hover": {
        borderColor: "var(--color-accent-primary)",
        transform: "translateY(-1px)",
      },

      "&[data-solved='true']": {
        borderColor: "var(--color-status-running)",
      },

      "& > .quest-card-top": {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "0.4rem",

        "& > .quest-difficulty-badge": {
          padding: "0.15rem 0.45rem",
          borderRadius: "999px",
          fontSize: "0.7rem",
          fontWeight: 600,
          border: "1px solid var(--color-border-subtle)",
          backgroundColor: "var(--color-bg-panel)",

          "&.beginner": {
            color: "var(--color-status-running)",
            borderColor: "var(--color-status-running)",
          },
          "&.intermediate": {
            color: "var(--color-accent-primary)",
            borderColor: "var(--color-accent-primary)",
          },
          "&.pro": {
            color: "var(--color-library-accent)",
            borderColor: "var(--color-library-accent)",
          },
          "&.master": {
            color: "var(--color-status-stopped)",
            borderColor: "var(--color-status-stopped)",
          },
        },

        "& > .quest-card-status": {
          display: "inline-flex",
          alignItems: "center",
          gap: "0.3rem",
          fontSize: "0.74rem",
          fontWeight: 600,

          "& > .quest-card-workstate": {
            padding: "0.08rem 0.4rem",
            borderRadius: "999px",
            border: "1px solid var(--color-accent-tint-strong)",
            backgroundColor: "var(--color-accent-primary-bg)",
            color: "var(--color-accent-primary)",
            fontSize: "0.68rem",
          },

          "& > .quest-card-par": {
            color: "var(--color-library-accent)",
          },

          "& > .quest-card-solved": {
            color: "var(--color-status-running)",
          },
        },
      },

      "& > .quest-card-title": {
        fontSize: "0.92rem",
        fontWeight: 600,
        color: "var(--color-text-primary)",
      },

      "& > .quest-card-summary": {
        fontSize: "0.78rem",
        lineHeight: 1.45,
        color: "var(--color-text-secondary)",
        flex: 1,
      },

      "& > .quest-card-footer": {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "0.5rem",
        marginTop: "0.25rem",
        fontSize: "0.74rem",

        "& > .quest-card-par-hint": {
          color: "var(--color-text-muted)",
        },

        "& > .quest-card-cta": {
          marginLeft: "auto",
          color: "var(--color-accent-primary)",
          fontWeight: 600,
        },
      },
    },
  },
});

export default QuestOverviewWidget;
