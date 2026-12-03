import React from "react";

import styled from "@emotion/styled";

import type CircuitProject from "../../types/circuit/circuitProject";
import type LogicalCircuit from "../../types/circuit/logicalCircuit";
import type { CombinationalPurityAnalysis } from "../../types/simulation/truthState";
import type TruthState from "../../types/simulation/truthState";

import i18n from "../../i18n";
import CircuitTestSocket from "../../simulation/truthTable/circuitTestSocket";
import ExpressionParser from "../../simulation/truthTable/expressionParser";
import {
  sortTruthTableRows,
  toggleTruthTableSortColumn,
  type TruthStateSortDescriptor,
} from "../../simulation/truthTable/truthTableSort";

import { getHelpUiStrings } from "../helpLocales";
import type { TruthTablePlaygroundConfig } from "../plugins/truthTablePlaygroundPlugin";
import type { HelpLanguage } from "../types";

export type TruthTablePlaygroundViewProps = Omit<React.ComponentPropsWithoutRef<"div">, "children"> & {
  project: CircuitProject;
  initialCircuitId?: string;
  config: TruthTablePlaygroundConfig;
  helpLanguage: HelpLanguage;
};

type EvaluatedPlaygroundState = {
  rows: TruthState[];
  totalCount: string;
  truncated: boolean;
  oscillation: boolean;
  parserError: string | null;
};

function resolveTargetCircuit(project: CircuitProject, initialCircuitId?: string): LogicalCircuit | null {
  if (initialCircuitId) {
    const match = project.logicalCircuits.find((c) => c.logicalCircuitId === initialCircuitId);
    if (match) {
      return match;
    }
  }
  return project.logicalCircuits[0] ?? null;
}

const TruthTablePlaygroundView = styled(({
  project,
  initialCircuitId,
  config,
  helpLanguage,
  ...other
}: TruthTablePlaygroundViewProps) => {
  const ui = React.useMemo(
    () => getHelpUiStrings(helpLanguage),
    [helpLanguage],
  );

  React.useEffect(
    () => {
      if (i18n.language !== helpLanguage) {
        void i18n.changeLanguage(helpLanguage);
      }
    },
    [helpLanguage],
  );

  const [filterText, setFilterText] = React.useState(config.filter);
  const [invertFilter, setInvertFilter] = React.useState(config.invert);
  const [isMultiline, setIsMultiline] = React.useState(config.filter.includes("\n"));
  const [sortList, setSortList] = React.useState<TruthStateSortDescriptor[]>([]);

  React.useEffect(
    () => {
      setFilterText(config.filter);
      setInvertFilter(config.invert);
      setIsMultiline(config.filter.includes("\n"));
      setSortList([]);
    },
    [config],
  );

  const targetCircuit = React.useMemo(
    () => resolveTargetCircuit(project, initialCircuitId),
    [project, initialCircuitId],
  );

  const socket = React.useMemo(
    () => (targetCircuit ? new CircuitTestSocket(targetCircuit, project) : null),
    [targetCircuit, project],
  );

  const purity: CombinationalPurityAnalysis | null = React.useMemo(
    () => (socket ? socket.analyzeCombinationalPurity() : null),
    [socket],
  );

  const evaluated: EvaluatedPlaygroundState = React.useMemo(
    () => {
      if (!socket || socket.inputs.length === 0 || socket.outputs.length === 0) {
        return {
          rows: [],
          totalCount: "0",
          truncated: false,
          oscillation: false,
          parserError: null,
        };
      }

      const trimmedFilter = filterText.trim();
      let predicate: ((state: TruthState) => boolean) | null = null;
      let parserError: string | null = null;

      if (trimmedFilter.length > 0) {
        const parser = new ExpressionParser(socket);
        const parsed = parser.parsePredicate(trimmedFilter, invertFilter);
        if (parser.errorCount > 0 || !parsed) {
          parserError = parser.errorText || "Invalid filter expression";
        } else {
          predicate = parsed;
        }
      }

      const result = socket.buildTruthTable({
        include: predicate,
        maxCount: config.maxRows,
      });

      return {
        rows: result.rows ?? [],
        totalCount: socket.totalCombinations.toString(),
        truncated: result.truncated,
        oscillation: result.oscillation,
        parserError,
      };
    },
    [
      socket,
      filterText,
      invertFilter,
      config.maxRows,
    ],
  );

  const sortedRows = React.useMemo(
    () => sortTruthTableRows(evaluated.rows, sortList),
    [evaluated.rows, sortList],
  );

  const handleSortClick = React.useCallback(
    (kind: "input" | "output", index: number, extendWithShift: boolean) => {
      setSortList((prev) => toggleTruthTableSortColumn(prev, { kind, index }, extendWithShift));
    },
    [],
  );

  const handleToggleMultiline = React.useCallback(
    () => {
      setIsMultiline((prev) => {
        if (prev) {
          setFilterText((current) => current.replace(/\r?\n+/g, " "));
        }
        return !prev;
      });
    },
    [],
  );

  const handleReset = React.useCallback(
    () => {
      setFilterText(config.filter);
      setInvertFilter(config.invert);
      setIsMultiline(config.filter.includes("\n"));
      setSortList([]);
    },
    [config.filter, config.invert],
  );

  const inputId = React.useId();
  const invertId = React.useId();
  const hasPins = Boolean(socket && socket.inputs.length > 0 && socket.outputs.length > 0);
  const isDirty = filterText !== config.filter || invertFilter !== config.invert || sortList.length > 0;

  return (
    <div data-component="TruthTablePlaygroundView" {...other}>
      <div className="pg-header">
        <div className="pg-title-group">
          <span className="pg-circuit-name">{targetCircuit?.name ?? ui.playgroundTitle}</span>
          {config.caption && <span className="pg-caption">{config.caption}</span>}
        </div>
        <button
          type="button"
          className="pg-reset-btn"
          onClick={handleReset}
          disabled={!isDirty}
        >
          {ui.playgroundReset}
        </button>
      </div>

      {hasPins && socket && (
        <div className="pg-pins-bar">
          <div className="pg-pin-group">
            <span className="pg-pin-label">{ui.playgroundInputs}:</span>
            {socket.inputs.map((inp) => (
              <code key={inp.pin.pinId} className="pg-pin-chip in">
                {inp.pin.name}
                {inp.pin.bitWidth > 1 ? `[${inp.pin.bitWidth}]` : ""}
              </code>
            ))}
          </div>
          <div className="pg-pin-group">
            <span className="pg-pin-label">{ui.playgroundOutputs}:</span>
            {socket.outputs.map((out) => (
              <code key={out.pin.pinId} className="pg-pin-chip out">
                {out.pin.name}
                {out.pin.bitWidth > 1 ? `[${out.pin.bitWidth}]` : ""}
              </code>
            ))}
          </div>
        </div>
      )}

      {purity && !purity.isPurelyCombinational && (
        <div className="pg-warning-box" role="status">
          <div className="pg-warning-title">{ui.playgroundNonCombinationalTitle}</div>
          <p className="pg-warning-body">{ui.playgroundNonCombinationalBody}</p>
          <ul className="pg-warning-list">
            {purity.reasons.map((reason, idx) => (
              <li key={`${reason.kind}-${reason.symbolId ?? idx}`}>
                <strong>
                  {reason.kind === "feedbackLoop" ? ui.playgroundReasonFeedback : ui.playgroundReasonStateful}:
                </strong>{" "}
                <code>{reason.reportName}</code>
              </li>
            ))}
          </ul>
        </div>
      )}

      {config.presets.length > 0 && (
        <div className="pg-presets-row" role="group" aria-label={ui.playgroundPresetsLabel}>
          <span className="pg-presets-label">{ui.playgroundPresetsLabel}:</span>
          <button
            type="button"
            className={`pg-preset-btn${filterText.trim() === "" ? " active" : ""}`}
            onClick={() => setFilterText("")}
          >
            {ui.playgroundAllRowsPreset}
          </button>
          {config.presets.map((preset) => {
            const isActive = filterText.trim() === preset.expression.trim();
            return (
              <button
                key={`${preset.label}-${preset.expression}`}
                type="button"
                className={`pg-preset-btn${isActive ? " active" : ""}`}
                onClick={() => {
                  setFilterText(preset.expression);
                  if (preset.expression.includes("\n")) {
                    setIsMultiline(true);
                  }
                }}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="pg-controls">
        <div className="pg-filter-field">
          <div className="pg-filter-label-row">
            <label className="pg-filter-label" htmlFor={inputId}>
              {ui.playgroundFilterLabel}
            </label>
            <button
              type="button"
              className={`pg-multiline-btn${isMultiline ? " active" : ""}`}
              aria-pressed={isMultiline}
              onClick={handleToggleMultiline}
            >
              {isMultiline ? ui.playgroundSingleLineToggle : ui.playgroundMultilineToggle}
            </button>
          </div>
          {isMultiline ? (
            <textarea
              id={inputId}
              rows={3}
              className={`pg-filter-input pg-filter-textarea${evaluated.parserError ? " has-error" : ""}`}
              value={filterText}
              onChange={(event) => setFilterText(event.target.value)}
              placeholder={ui.playgroundFilterPlaceholder}
              spellCheck={false}
              autoComplete="off"
            />
          ) : (
            <input
              id={inputId}
              type="text"
              className={`pg-filter-input${evaluated.parserError ? " has-error" : ""}`}
              value={filterText}
              onChange={(event) => setFilterText(event.target.value)}
              placeholder={ui.playgroundFilterPlaceholder}
              spellCheck={false}
              autoComplete="off"
            />
          )}
        </div>

        <div className="pg-controls-meta">
          <label className="pg-invert-toggle" htmlFor={invertId}>
            <input
              id={invertId}
              type="checkbox"
              checked={invertFilter}
              onChange={(event) => setInvertFilter(event.target.checked)}
            />
            <span>{ui.playgroundInvertFilter}</span>
          </label>

          <span className="pg-count-badge" aria-live="polite">
            {ui.playgroundMatchesLabel}: <strong>{evaluated.rows.length}</strong> {ui.playgroundOfLabel}{" "}
            <strong>{evaluated.totalCount}</strong>
          </span>
        </div>
      </div>

      {evaluated.parserError && (
        <div className="pg-error-box" role="alert">
          {evaluated.parserError}
        </div>
      )}

      {evaluated.oscillation && (
        <div className="pg-error-box" role="alert">
          {ui.playgroundOscillationError}
        </div>
      )}

      {!hasPins ? (
        <div className="pg-empty-state">{ui.playgroundNoPins}</div>
      ) : evaluated.rows.length === 0 && !evaluated.oscillation ? (
        <div className="pg-empty-state">{ui.playgroundNoMatches}</div>
      ) : socket ? (
        <div className="pg-table-wrap">
          <table className="pg-table">
            <thead>
              <tr>
                {socket.inputs.map((inp, inIdx) => {
                  const sortIndex = sortList.findIndex((s) => s.key === `input:${inIdx}`);
                  const sortDesc = sortIndex >= 0 ? sortList[sortIndex] : null;
                  const ariaSort = sortDesc
                    ? sortDesc.direction === 1
                      ? "ascending"
                      : "descending"
                    : "none";
                  return (
                    <th
                      key={`in-${inp.pin.pinId}`}
                      className="col-in"
                      scope="col"
                      aria-sort={ariaSort}
                    >
                      <button
                        type="button"
                        className="pg-sort-btn"
                        title={ui.playgroundSortHint}
                        onClick={(event) => handleSortClick("input", inIdx, event.shiftKey)}
                      >
                        <span>{inp.pin.name}</span>
                        {sortDesc && (
                          <span className="pg-sort-indicator" aria-hidden="true">
                            {sortDesc.direction === 1 ? "▲" : "▼"}
                            {sortList.length > 1 ? sortIndex + 1 : ""}
                          </span>
                        )}
                      </button>
                    </th>
                  );
                })}
                {socket.outputs.map((out, outIdx) => {
                  const sortIndex = sortList.findIndex((s) => s.key === `output:${outIdx}`);
                  const sortDesc = sortIndex >= 0 ? sortList[sortIndex] : null;
                  const ariaSort = sortDesc
                    ? sortDesc.direction === 1
                      ? "ascending"
                      : "descending"
                    : "none";
                  return (
                    <th
                      key={`out-${out.pin.pinId}`}
                      className={`col-out${outIdx === 0 ? " col-out-first" : ""}`}
                      scope="col"
                      aria-sort={ariaSort}
                    >
                      <button
                        type="button"
                        className="pg-sort-btn"
                        title={ui.playgroundSortHint}
                        onClick={(event) => handleSortClick("output", outIdx, event.shiftKey)}
                      >
                        <span>{out.pin.name}</span>
                        {sortDesc && (
                          <span className="pg-sort-indicator" aria-hidden="true">
                            {sortDesc.direction === 1 ? "▲" : "▼"}
                            {sortList.length > 1 ? sortIndex + 1 : ""}
                          </span>
                        )}
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {sortedRows.map((row, rowIdx) => (
                <tr key={rowIdx}>
                  {socket.inputs.map((inp, inIdx) => (
                    <td key={`in-${inp.pin.pinId}`} className="col-in">
                      {row.formatInput(inIdx)}
                    </td>
                  ))}
                  {socket.outputs.map((out, outIdx) => (
                    <td
                      key={`out-${out.pin.pinId}`}
                      className={`col-out${outIdx === 0 ? " col-out-first" : ""}`}
                    >
                      {row.formatOutput(outIdx)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {evaluated.truncated && (
        <div className="pg-truncated-note">{ui.playgroundTruncatedNotice}</div>
      )}
    </div>
  );
})({
  display: "flex",
  flexDirection: "column",
  gap: "0.75rem",
  padding: "1rem",
  borderRadius: "0.5rem",
  border: "1px solid var(--color-border-subtle)",
  backgroundColor: "var(--color-bg-surface)",

  "& .pg-header": {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.75rem",
    flexWrap: "wrap",
  },

  "& .pg-title-group": {
    display: "flex",
    alignItems: "baseline",
    gap: "0.6rem",
    flexWrap: "wrap",
  },

  "& .pg-circuit-name": {
    fontWeight: 600,
    fontSize: "0.95rem",
    color: "var(--color-text-primary)",
  },

  "& .pg-caption": {
    fontSize: "0.85rem",
    color: "var(--color-text-secondary)",
  },

  "& .pg-reset-btn": {
    padding: "0.3rem 0.65rem",
    borderRadius: "0.375rem",
    border: "1px solid var(--color-border-strong)",
    backgroundColor: "var(--color-bg-elevated)",
    color: "var(--color-text-primary)",
    fontSize: "0.8rem",
    cursor: "pointer",
    "&:disabled": {
      opacity: 0.45,
      cursor: "default",
    },
    "&:not(:disabled):hover": {
      borderColor: "var(--color-accent-primary)",
    },
  },

  "& .pg-pins-bar": {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.5rem 1rem",
    alignItems: "center",
    fontSize: "0.8rem",
  },

  "& .pg-pin-group": {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "0.35rem",
  },

  "& .pg-pin-label": {
    color: "var(--color-text-secondary)",
    fontWeight: 500,
  },

  "& .pg-pin-chip": {
    padding: "0.1rem 0.4rem",
    borderRadius: "0.25rem",
    fontSize: "0.78rem",
    border: "1px solid var(--color-border-subtle)",
    backgroundColor: "var(--color-bg-elevated)",
    color: "var(--color-text-primary)",
    "&.out": {
      borderColor: "var(--color-accent-tint-strong)",
      backgroundColor: "var(--color-accent-tint-subtle)",
    },
  },

  "& .pg-warning-box": {
    padding: "0.75rem 0.9rem",
    borderRadius: "0.375rem",
    border: "1px solid var(--color-warning-border)",
    backgroundColor: "var(--color-warning-bg)",
    color: "var(--color-text-primary)",
    fontSize: "0.84rem",
  },

  "& .pg-warning-title": {
    fontWeight: 600,
    color: "var(--color-warning)",
    marginBottom: "0.25rem",
  },

  "& .pg-warning-body": {
    margin: "0 0 0.35rem 0",
    color: "var(--color-text-secondary)",
  },

  "& .pg-warning-list": {
    margin: 0,
    paddingLeft: "1.2rem",
  },

  "& .pg-presets-row": {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "0.4rem",
  },

  "& .pg-presets-label": {
    fontSize: "0.8rem",
    color: "var(--color-text-secondary)",
    marginRight: "0.15rem",
  },

  "& .pg-preset-btn": {
    padding: "0.25rem 0.6rem",
    borderRadius: "999px",
    border: "1px solid var(--color-border-strong)",
    backgroundColor: "var(--color-bg-elevated)",
    color: "var(--color-text-secondary)",
    fontSize: "0.78rem",
    cursor: "pointer",
    "&:hover": {
      borderColor: "var(--color-accent-primary)",
      color: "var(--color-text-primary)",
    },
    "&.active": {
      borderColor: "var(--color-accent-primary)",
      backgroundColor: "var(--color-accent-tint)",
      color: "var(--color-accent-primary)",
      fontWeight: 600,
    },
  },

  "& .pg-controls": {
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
  },

  "& .pg-filter-field": {
    display: "flex",
    flexDirection: "column",
    gap: "0.3rem",
  },

  "& .pg-filter-label-row": {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.5rem",
  },

  "& .pg-filter-label": {
    fontSize: "0.8rem",
    fontWeight: 500,
    color: "var(--color-text-secondary)",
  },

  "& .pg-multiline-btn": {
    padding: "0.15rem 0.5rem",
    borderRadius: "0.25rem",
    border: "1px solid var(--color-border-strong)",
    backgroundColor: "var(--color-bg-elevated)",
    color: "var(--color-text-secondary)",
    fontSize: "0.75rem",
    cursor: "pointer",
    "&:hover": {
      borderColor: "var(--color-accent-primary)",
      color: "var(--color-text-primary)",
    },
    "&.active": {
      borderColor: "var(--color-accent-primary)",
      backgroundColor: "var(--color-accent-tint)",
      color: "var(--color-accent-primary)",
    },
  },

  "& .pg-filter-textarea": {
    resize: "vertical",
    minHeight: "4.2rem",
    lineHeight: 1.4,
  },

  "& .pg-filter-input": {
    width: "100%",
    boxSizing: "border-box",
    padding: "0.45rem 0.65rem",
    borderRadius: "0.375rem",
    border: "1px solid var(--color-border-strong)",
    backgroundColor: "var(--color-bg-base)",
    color: "var(--color-text-primary)",
    fontFamily: "var(--font-mono, monospace)",
    fontSize: "0.85rem",
    "&:focus": {
      outline: "none",
      borderColor: "var(--color-accent-primary)",
    },
    "&.has-error": {
      borderColor: "var(--color-error-border)",
    },
  },

  "& .pg-controls-meta": {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.75rem",
    flexWrap: "wrap",
    fontSize: "0.82rem",
  },

  "& .pg-invert-toggle": {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.4rem",
    color: "var(--color-text-primary)",
    cursor: "pointer",
    userSelect: "none",
  },

  "& .pg-count-badge": {
    color: "var(--color-text-secondary)",
  },

  "& .pg-error-box": {
    padding: "0.6rem 0.8rem",
    borderRadius: "0.375rem",
    border: "1px solid var(--color-error-border)",
    backgroundColor: "var(--color-error-bg)",
    color: "var(--color-error-text)",
    fontSize: "0.82rem",
    whiteSpace: "pre-wrap",
    fontFamily: "var(--font-mono, monospace)",
  },

  "& .pg-empty-state": {
    padding: "0.9rem",
    borderRadius: "0.375rem",
    border: "1px dashed var(--color-border-strong)",
    color: "var(--color-text-secondary)",
    fontSize: "0.85rem",
    textAlign: "center",
  },

  "& .pg-table-wrap": {
    overflowX: "auto",
    maxHeight: "22rem",
    borderRadius: "0.375rem",
    border: "1px solid var(--color-border-subtle)",
  },

  "& .pg-table": {
    width: "100%",
    borderCollapse: "collapse",
    fontFamily: "var(--font-mono, monospace)",
    fontSize: "0.82rem",
    textAlign: "center",
    "& th, & td": {
      padding: "0.35rem 0.6rem",
      borderBottom: "1px solid var(--color-border-subtle)",
    },
    "& thead th": {
      position: "sticky",
      top: 0,
      backgroundColor: "var(--color-bg-elevated)",
      color: "var(--color-text-primary)",
      fontWeight: 600,
      padding: 0,
    },
    "& .pg-sort-btn": {
      width: "100%",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "0.3rem",
      padding: "0.35rem 0.6rem",
      border: "none",
      background: "transparent",
      color: "inherit",
      font: "inherit",
      cursor: "pointer",
      "&:hover": {
        color: "var(--color-accent-primary)",
      },
    },
    "& .pg-sort-indicator": {
      fontSize: "0.7rem",
      color: "var(--color-accent-primary)",
    },
    "& .col-out": {
      backgroundColor: "var(--color-accent-tint-subtle)",
    },
    "& thead .col-out": {
      backgroundColor: "var(--color-accent-primary-bg)",
    },
    "& .col-out-first": {
      borderLeft: "2px solid var(--color-border-strong)",
    },
  },

  "& .pg-truncated-note": {
    fontSize: "0.78rem",
    color: "var(--color-text-secondary)",
  },
});

export default TruthTablePlaygroundView;
