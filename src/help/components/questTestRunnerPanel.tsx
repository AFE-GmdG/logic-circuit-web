import React from "react";

import styled from "@emotion/styled";

import CircuitContext from "../../contexts/circuitContext";

import type CircuitProject from "../../types/circuit/circuitProject";

import { getHelpUiStrings } from "../helpLocales";
import { evaluateQuest } from "../quests/questEvaluator";
import { loadQuestProgress, recordQuestEvaluation } from "../quests/questProgress";
import type {
  QuestConstraintViolation,
  QuestDefinition,
  QuestEvaluationResult,
  QuestOutputValue,
  QuestProgressEntry,
} from "../quests/questTypes";
import type { HelpLanguage } from "../types";
import QuestHintsAccordion from "./questHintsAccordion";

export type QuestTestRunnerPanelProps = Omit<React.ComponentPropsWithoutRef<"section">, "children"> & {
  quest: QuestDefinition;
  helpLanguage: HelpLanguage;
  onBeforeEvaluate?: (project: CircuitProject) => void;
  readOnlyProgress?: boolean;
};

function formatSignalMap(values: Record<string, number>): string {
  const entries = Object.entries(values);
  if (entries.length === 0) {
    return "—";
  }
  return entries.map(([key, val]) => `${key}=${val}`).join(", ");
}

function formatActualMap(
  values: Record<string, QuestOutputValue>,
  unconnectedLabel: string,
  undefinedLabel: string,
): string {
  const entries = Object.entries(values);
  if (entries.length === 0) {
    return "—";
  }
  return entries
    .map(([key, val]) => {
      if (val === "unconnected") {
        return `${key}=${unconnectedLabel}`;
      }
      if (val === "undefined") {
        return `${key}=${undefinedLabel}`;
      }
      return `${key}=${val}`;
    })
    .join(", ");
}

function formatViolation(
  violation: QuestConstraintViolation,
  strings: ReturnType<typeof getHelpUiStrings>,
): string {
  if (violation.kind === "forbiddenGate") {
    return `${strings.questConstraintForbidden}: ${violation.gateType}`;
  }
  if (violation.kind === "disallowedGate") {
    return `${strings.questConstraintDisallowed}: ${violation.gateType}`;
  }
  return `${strings.questConstraintMaxGates}: ${violation.gateCount} / ${violation.maxGates}`;
}

const QuestTestRunnerPanel = styled(({
  quest,
  helpLanguage,
  onBeforeEvaluate,
  readOnlyProgress = false,
  ...other
}: QuestTestRunnerPanelProps) => {
  const circuitContext = React.useContext(CircuitContext);
  const strings = getHelpUiStrings(helpLanguage);
  const [evaluation, setEvaluation] = React.useState<QuestEvaluationResult | null>(null);
  const [persistedEntry, setPersistedEntry] = React.useState<QuestProgressEntry | null>(
    () => loadQuestProgress()[quest.id] ?? null,
  );

  React.useEffect(
    () => {
      setPersistedEntry(loadQuestProgress()[quest.id] ?? null);
      setEvaluation(null);
    },
    [quest.id],
  );

  const handleCheckSolution = React.useCallback(
    () => {
      if (!circuitContext?.currentCircuit) {
        return;
      }
      onBeforeEvaluate?.(circuitContext.project);
      const result = evaluateQuest(circuitContext.currentCircuit, quest, circuitContext.project);
      setEvaluation(result);
      if (result.passed && !readOnlyProgress) {
        const updatedMap = recordQuestEvaluation(result);
        setPersistedEntry(updatedMap[quest.id] ?? null);
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("lcw-quest-progress-changed"));
        }
      }
    },
    [
      circuitContext,
      onBeforeEvaluate,
      quest,
      readOnlyProgress,
    ],
  );

  const isSolved = Boolean(evaluation?.passed || persistedEntry?.solved);
  const isParAchieved = Boolean(evaluation?.parAchieved || persistedEntry?.parAchieved);
  const parTarget = quest.constraints?.parGates;

  return (
    <section
      data-component="QuestTestRunnerPanel"
      aria-label={strings.questCheckSolution}
      {...other}
    >
      <div className="quest-runner-header">
        <button
          type="button"
          className="quest-check-btn"
          onClick={handleCheckSolution}
        >
          {strings.questCheckSolution}
        </button>

        <div className="quest-runner-badges">
          {isSolved && (
            <span className="quest-badge solved" data-testid="quest-solved-badge">
              {`✓ ${strings.questSolvedBadge}`}
            </span>
          )}
          {evaluation && !evaluation.passed && (
            <span className="quest-badge failed" data-testid="quest-failed-badge">
              {`✕ ${strings.questFailedBadge}`}
            </span>
          )}
          {isParAchieved && (
            <span className="quest-badge par" data-testid="quest-par-badge">
              {`★ ${strings.questParBadge}`}
            </span>
          )}
          {evaluation && (
            <span className="quest-meta-chip">
              {`${strings.questGatesLabel}: ${evaluation.gateCount}`}
              {parTarget !== undefined ? ` (${strings.questParLabel} ≤ ${parTarget})` : ""}
            </span>
          )}
          {!evaluation && parTarget !== undefined && (
            <span className="quest-meta-chip">
              {`${strings.questParLabel} ≤ ${parTarget} ${strings.questGatesLabel}`}
            </span>
          )}
        </div>
      </div>

      {evaluation && (
        <div className="quest-runner-results">
          <div className="quest-progress-summary">
            {`${evaluation.passedCases} / ${evaluation.totalCases} ${strings.questTestsProgress}`}
          </div>

          {(evaluation.oscillation || evaluation.error) && (
            <div className="quest-error-banner" role="alert">
              {evaluation.error ?? strings.questOscillationError}
            </div>
          )}

          {evaluation.constraintViolations.length > 0 && (
            <div className="quest-error-banner" role="alert">
              <div className="quest-violations-title">{strings.questConstraintViolationsTitle}</div>
              <ul>
                {evaluation.constraintViolations.map((violation, idx) => (
                  <li key={`${violation.kind}-${idx}`}>{formatViolation(violation, strings)}</li>
                ))}
              </ul>
            </div>
          )}

          {evaluation.cases.length > 0 && (
            <div className="quest-table-wrap">
              <table className="quest-results-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>{strings.questTableInput}</th>
                    <th>{strings.questTableExpected}</th>
                    <th>{strings.questTableActual}</th>
                    <th>{strings.questTableStatus}</th>
                  </tr>
                </thead>
                <tbody>
                  {evaluation.cases.map((testCase) => (
                    <tr key={testCase.index} data-passed={testCase.passed ? "true" : "false"}>
                      <td>{testCase.label}</td>
                      <td className="mono">{formatSignalMap(testCase.inputs)}</td>
                      <td className="mono">{formatSignalMap(testCase.expected)}</td>
                      <td className="mono">
                        {formatActualMap(testCase.actual, strings.questUnconnected, strings.questUndefined)}
                      </td>
                      <td className="status-cell">{testCase.passed ? "✓" : "✕"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <QuestHintsAccordion hints={quest.hints} helpLanguage={helpLanguage} />
    </section>
  );
})({
  display: "flex",
  flexDirection: "column",
  gap: "0.75rem",
  padding: "0.75rem 0.9rem",
  borderTop: "1px solid var(--color-border-subtle)",
  backgroundColor: "var(--color-bg-panel)",

  "& > .quest-runner-header": {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.6rem",

    "& > .quest-check-btn": {
      padding: "0.45rem 0.95rem",
      borderRadius: "0.375rem",
      border: "1px solid var(--color-accent-primary)",
      backgroundColor: "var(--color-accent-primary)",
      color: "var(--color-bg-base)",
      fontSize: "0.85rem",
      fontWeight: 600,
      cursor: "pointer",

      "&:hover": {
        backgroundColor: "var(--color-accent-primary-hover)",
        borderColor: "var(--color-accent-primary-hover)",
      },
    },

    "& > .quest-runner-badges": {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      gap: "0.45rem",

      "& > .quest-badge": {
        display: "inline-flex",
        alignItems: "center",
        padding: "0.2rem 0.55rem",
        borderRadius: "999px",
        fontSize: "0.75rem",
        fontWeight: 600,

        "&.solved": {
          backgroundColor: "var(--color-success-bg)",
          color: "var(--color-status-running)",
          border: "1px solid var(--color-status-running)",
        },

        "&.failed": {
          backgroundColor: "var(--color-error-bg)",
          color: "var(--color-status-stopped)",
          border: "1px solid var(--color-status-stopped)",
        },

        "&.par": {
          backgroundColor: "var(--color-library-bg)",
          color: "var(--color-library-accent)",
          border: "1px solid var(--color-library-border)",
        },
      },

      "& > .quest-meta-chip": {
        fontSize: "0.76rem",
        color: "var(--color-text-secondary)",
        padding: "0.18rem 0.5rem",
        borderRadius: "0.3rem",
        border: "1px solid var(--color-border-subtle)",
        backgroundColor: "var(--color-bg-surface)",
      },
    },
  },

  "& > .quest-runner-results": {
    display: "flex",
    flexDirection: "column",
    gap: "0.55rem",

    "& > .quest-progress-summary": {
      fontSize: "0.8rem",
      fontWeight: 600,
      color: "var(--color-text-primary)",
    },

    "& > .quest-error-banner": {
      padding: "0.5rem 0.7rem",
      borderRadius: "0.35rem",
      border: "1px solid var(--color-status-stopped)",
      backgroundColor: "var(--color-error-bg)",
      color: "var(--color-status-stopped)",
      fontSize: "0.8rem",

      "& > .quest-violations-title": {
        fontWeight: 600,
        marginBottom: "0.25rem",
      },

      "& ul": {
        margin: 0,
        paddingLeft: "1.1rem",
      },
    },

    "& > .quest-table-wrap": {
      overflowX: "auto",
      border: "1px solid var(--color-border-subtle)",
      borderRadius: "0.375rem",
      backgroundColor: "var(--color-bg-surface)",

      "& > .quest-results-table": {
        width: "100%",
        borderCollapse: "collapse",
        fontSize: "0.78rem",

        "& th, & td": {
          padding: "0.35rem 0.55rem",
          textAlign: "left",
          borderBottom: "1px solid var(--color-border-subtle)",
        },

        "& th": {
          fontWeight: 600,
          color: "var(--color-text-secondary)",
          backgroundColor: "var(--color-bg-panel)",
        },

        "& td.mono": {
          fontFamily: "var(--font-family-mono)",
        },

        "& tr[data-passed='false']": {
          backgroundColor: "var(--color-error-bg)",
        },

        "& tr[data-passed='true'] td.status-cell": {
          color: "var(--color-status-running)",
          fontWeight: 700,
        },

        "& tr[data-passed='false'] td.status-cell": {
          color: "var(--color-status-stopped)",
          fontWeight: 700,
        },
      },
    },
  },
});

export default QuestTestRunnerPanel;
