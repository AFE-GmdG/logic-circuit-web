import React from "react";

import styled from "@emotion/styled";

import { getHelpUiStrings } from "../helpLocales";
import { useQuestAssetContext } from "../quests/questAssetContext";
import { resolveQuestLocalizedText } from "../quests/questLoader";
import {
  applySubmissionToLocalWorkState,
  evaluateSubmissionSession,
  exportQuestSubmissionZip,
  importQuestSubmissionZip,
  type QuestSubmissionDescriptor,
  type QuestSubmissionVerificationStatus,
} from "../quests/questSubmissionArchive";
import type { HelpLanguage } from "../types";

export type QuestSubmissionImportMode = "review" | "apply";

export type QuestSubmissionPanelProps = Omit<React.ComponentPropsWithoutRef<"section">, "children"> & {
  descriptors: readonly QuestSubmissionDescriptor[];
  packageHash: string;
  packageTitle?: string;
  helpLanguage: HelpLanguage;
};

function triggerZipDownload(bytes: Uint8Array, fileName: string): void {
  if (typeof document === "undefined" || typeof URL === "undefined") {
    return;
  }
  const bufferCopy = new Uint8Array(bytes.byteLength);
  bufferCopy.set(bytes);
  const blob = new Blob([bufferCopy], { type: "application/zip" });
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(objectUrl);
}

function getStatusLabel(
  status: QuestSubmissionVerificationStatus,
  strings: ReturnType<typeof getHelpUiStrings>,
): string {
  if (status === "verified") {
    return strings.questSubmissionStatusVerified;
  }
  if (status === "hash_mismatch") {
    return strings.questSubmissionStatusHashMismatch;
  }
  if (status === "missing_submission") {
    return strings.questSubmissionStatusMissing;
  }
  if (status === "invalid_circuit") {
    return strings.questSubmissionStatusInvalid;
  }
  return strings.questSubmissionStatusUnknown;
}

const QuestSubmissionPanel = styled(({
  descriptors,
  packageHash,
  packageTitle,
  helpLanguage,
  ...other
}: QuestSubmissionPanelProps) => {
  const strings = getHelpUiStrings(helpLanguage);
  const { reviewSession, setReviewSession, clearReviewSession } = useQuestAssetContext();
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const [exportOpen, setExportOpen] = React.useState(false);
  const [authorName, setAuthorName] = React.useState("");
  const [comment, setComment] = React.useState("");
  const [importMode, setImportMode] = React.useState<QuestSubmissionImportMode>("review");
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [isBusy, setIsBusy] = React.useState(false);

  const descriptorTitleById = React.useMemo(
    () => {
      const map = new Map<string, string>();
      for (const item of descriptors) {
        map.set(item.questId, resolveQuestLocalizedText(item.quest.title, helpLanguage));
      }
      return map;
    },
    [descriptors, helpLanguage],
  );

  const handleExport = React.useCallback(
    async () => {
      setErrorMessage(null);
      setStatusMessage(null);
      setIsBusy(true);
      try {
        const result = await exportQuestSubmissionZip({
          descriptors,
          packageHash,
          packageTitle,
          authorName,
          comment,
        });
        if (result.exportedCount === 0) {
          setErrorMessage(strings.questSubmissionNoWorkStates);
          return;
        }
        triggerZipDownload(result.bytes, result.fileName);
        setStatusMessage(`${strings.questSubmissionExportedInfo}: ${result.fileName} (${result.exportedCount})`);
        setExportOpen(false);
      } catch (error: unknown) {
        setErrorMessage(error instanceof Error ? error.message : String(error));
      } finally {
        setIsBusy(false);
      }
    },
    [
      authorName,
      comment,
      descriptors,
      packageHash,
      packageTitle,
      strings.questSubmissionExportedInfo,
      strings.questSubmissionNoWorkStates,
    ],
  );

  const handleImportFile = React.useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (!file) {
        return;
      }

      setErrorMessage(null);
      setStatusMessage(null);
      setIsBusy(true);

      try {
        const buffer = await file.arrayBuffer();
        const imported = await importQuestSubmissionZip({
          data: buffer,
          fileName: file.name,
          descriptors,
          expectedPackageHash: packageHash,
        });
        if (!imported.ok) {
          setErrorMessage(imported.error);
          return;
        }

        if (importMode === "review") {
          setReviewSession?.(imported.session);
          return;
        }

        const evaluated = evaluateSubmissionSession(imported.session, descriptors);
        const { importedCount, skippedCount } = applySubmissionToLocalWorkState(evaluated, descriptors);
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("lcw-quest-progress-changed"));
        }
        const warningSuffix = evaluated.warnings.length > 0 ? ` (${evaluated.warnings[0]})` : "";
        setStatusMessage(
          `${strings.questSubmissionAppliedInfo}: ${importedCount}` +
          (skippedCount > 0 ? `, ${skippedCount} übersprungen` : "") +
          warningSuffix,
        );
      } catch (error: unknown) {
        setErrorMessage(error instanceof Error ? error.message : String(error));
      } finally {
        setIsBusy(false);
      }
    },
    [
      descriptors,
      importMode,
      packageHash,
      setReviewSession,
      strings.questSubmissionAppliedInfo,
    ],
  );

  const handleEvaluateAll = React.useCallback(
    () => {
      if (!reviewSession || !setReviewSession) {
        return;
      }
      const evaluated = evaluateSubmissionSession(reviewSession, descriptors);
      setReviewSession(evaluated);
    },
    [
      descriptors,
      reviewSession,
      setReviewSession,
    ],
  );

  return (
    <section data-component="QuestSubmissionPanel" {...other}>
      <div className="submission-toolbar">
        <div className="submission-actions-row">
          <button
            type="button"
            className="submission-btn primary"
            disabled={isBusy || descriptors.length === 0}
            onClick={() => setExportOpen((prev) => !prev)}
          >
            {strings.questSubmissionExportBtn}
          </button>

          <div className="submission-import-group">
            <span className="submission-mode-label">{strings.questSubmissionImportModeLabel}</span>
            <label className="submission-mode-option" title={strings.questSubmissionModeReviewDesc}>
              <input
                type="radio"
                name={`submission-import-mode-${packageHash.slice(0, 8)}`}
                checked={importMode === "review"}
                onChange={() => setImportMode("review")}
              />
              <span>{strings.questSubmissionModeReview}</span>
            </label>
            <label className="submission-mode-option" title={strings.questSubmissionModeApplyDesc}>
              <input
                type="radio"
                name={`submission-import-mode-${packageHash.slice(0, 8)}`}
                checked={importMode === "apply"}
                onChange={() => setImportMode("apply")}
              />
              <span>{strings.questSubmissionModeApply}</span>
            </label>
            <button
              type="button"
              className="submission-btn"
              disabled={isBusy || descriptors.length === 0}
              onClick={() => fileInputRef.current?.click()}
            >
              {strings.questSubmissionImportBtn}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".zip,application/zip"
              className="submission-hidden-input"
              onChange={(event) => {
                void handleImportFile(event);
              }}
            />
          </div>
        </div>

        {exportOpen && (
          <div className="submission-export-form">
            <label className="submission-field">
              <span>{strings.questSubmissionAuthorLabel}</span>
              <input
                type="text"
                value={authorName}
                placeholder={strings.questSubmissionAuthorPlaceholder}
                onChange={(event) => setAuthorName(event.target.value)}
              />
            </label>
            <label className="submission-field">
              <span>{strings.questSubmissionCommentLabel}</span>
              <input
                type="text"
                value={comment}
                placeholder={strings.questSubmissionCommentPlaceholder}
                onChange={(event) => setComment(event.target.value)}
              />
            </label>
            <div className="submission-export-actions">
              <button
                type="button"
                className="submission-btn primary"
                disabled={isBusy}
                onClick={() => {
                  void handleExport();
                }}
              >
                {strings.questSubmissionDownloadBtn}
              </button>
            </div>
          </div>
        )}

        {statusMessage && (
          <div className="submission-feedback success" role="status">
            {statusMessage}
          </div>
        )}

        {errorMessage && (
          <div className="submission-feedback error" role="alert">
            {errorMessage}
          </div>
        )}
      </div>

      {reviewSession && (
        <div className="submission-review-card">
          <div className="submission-review-header">
            <div className="submission-review-meta">
              <strong>{reviewSession.fileName}</strong>
              {reviewSession.authorName && (
                <span className="submission-meta-chip">{reviewSession.authorName}</span>
              )}
              {reviewSession.comment && (
                <span className="submission-meta-comment">{reviewSession.comment}</span>
              )}
              <span className={`submission-hash-badge ${reviewSession.packageHashMatch ? "ok" : "warn"}`}>
                {reviewSession.packageHashMatch
                  ? strings.questSubmissionPackHashOk
                  : strings.questSubmissionPackHashMismatch}
              </span>
            </div>

            <div className="submission-review-controls">
              <button
                type="button"
                className="submission-btn primary"
                onClick={handleEvaluateAll}
              >
                {strings.questSubmissionCheckAllBtn}
              </button>
              <button
                type="button"
                className="submission-btn"
                onClick={() => clearReviewSession?.()}
              >
                {strings.questReviewExit}
              </button>
            </div>
          </div>

          {reviewSession.warnings.length > 0 && (
            <ul className="submission-warnings" role="alert">
              {reviewSession.warnings.map((warning, idx) => (
                <li key={`${idx}-${warning}`}>{warning}</li>
              ))}
            </ul>
          )}

          <div className="submission-table-wrap">
            <table className="submission-review-table">
              <thead>
                <tr>
                  <th>{strings.questSubmissionColQuest}</th>
                  <th>{strings.questSubmissionColIntegrity}</th>
                  <th>{strings.questSubmissionColEvaluation}</th>
                  <th>{strings.questSubmissionColAction}</th>
                </tr>
              </thead>
              <tbody>
                {reviewSession.entries.map((entry) => {
                  const evaluation = reviewSession.evaluationsByQuestId[entry.questId];
                  const title = descriptorTitleById.get(entry.questId) ?? entry.questId;
                  return (
                    <tr key={`${entry.questId}-${entry.status}`}>
                      <td>{title}</td>
                      <td>
                        <span className={`submission-status-pill ${entry.status}`}>
                          {getStatusLabel(entry.status, strings)}
                        </span>
                      </td>
                      <td>
                        {evaluation ? (
                          <span className={`submission-eval-text ${evaluation.passed ? "pass" : "fail"}`}>
                            {evaluation.passed ? `✓ ${strings.questSolvedBadge}` : `✕ ${strings.questFailedBadge}`}
                            {` (${evaluation.passedCases}/${evaluation.totalCases}, ${strings.questGatesLabel}: ${evaluation.gateCount})`}
                            {evaluation.parAchieved ? " ★" : ""}
                          </span>
                        ) : (
                          <span className="submission-eval-pending">{strings.questSubmissionNotEvaluatedYet}</span>
                        )}
                      </td>
                      <td>
                        {entry.docPath && (
                          <a className="submission-open-link" href={`#/${helpLanguage}/${entry.docPath}`}>
                            {strings.questSubmissionOpenInSandbox}
                          </a>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
})({
  display: "flex",
  flexDirection: "column",
  gap: "0.75rem",

  "& > .submission-toolbar": {
    display: "flex",
    flexDirection: "column",
    gap: "0.6rem",
    padding: "0.75rem 0.9rem",
    borderRadius: "0.5rem",
    border: "1px solid var(--color-border-subtle)",
    backgroundColor: "var(--color-bg-panel)",

    "& > .submission-actions-row": {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "0.6rem",
    },

    "& .submission-import-group": {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      gap: "0.5rem",
      fontSize: "0.78rem",
    },

    "& .submission-mode-label": {
      color: "var(--color-text-secondary)",
      fontWeight: 600,
    },

    "& .submission-mode-option": {
      display: "inline-flex",
      alignItems: "center",
      gap: "0.25rem",
      color: "var(--color-text-primary)",
      cursor: "pointer",
    },

    "& .submission-hidden-input": {
      display: "none",
    },

    "& > .submission-export-form": {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(12rem, 1fr))",
      gap: "0.6rem",
      paddingTop: "0.5rem",
      borderTop: "1px solid var(--color-border-subtle)",

      "& > .submission-field": {
        display: "flex",
        flexDirection: "column",
        gap: "0.25rem",
        fontSize: "0.76rem",
        color: "var(--color-text-secondary)",

        "& > input": {
          padding: "0.35rem 0.55rem",
          borderRadius: "0.35rem",
          border: "1px solid var(--color-border-strong)",
          backgroundColor: "var(--color-bg-surface)",
          color: "var(--color-text-primary)",
          fontSize: "0.8rem",
        },
      },

      "& > .submission-export-actions": {
        display: "flex",
        alignItems: "flex-end",
      },
    },

    "& > .submission-feedback": {
      padding: "0.45rem 0.65rem",
      borderRadius: "0.35rem",
      fontSize: "0.78rem",

      "&.success": {
        backgroundColor: "var(--color-success-bg)",
        border: "1px solid var(--color-status-running)",
        color: "var(--color-status-running)",
      },

      "&.error": {
        backgroundColor: "var(--color-error-bg)",
        border: "1px solid var(--color-status-stopped)",
        color: "var(--color-status-stopped)",
      },
    },
  },

  "& .submission-btn": {
    padding: "0.32rem 0.7rem",
    borderRadius: "0.35rem",
    border: "1px solid var(--color-border-strong)",
    backgroundColor: "var(--color-bg-surface)",
    color: "var(--color-text-primary)",
    fontSize: "0.78rem",
    fontWeight: 600,
    cursor: "pointer",

    "&.primary": {
      borderColor: "var(--color-accent-primary)",
      backgroundColor: "var(--color-accent-primary)",
      color: "var(--color-bg-base)",
    },

    "&:disabled": {
      opacity: 0.5,
      cursor: "not-allowed",
    },
  },

  "& > .submission-review-card": {
    display: "flex",
    flexDirection: "column",
    gap: "0.65rem",
    padding: "0.8rem 0.9rem",
    borderRadius: "0.5rem",
    border: "1px solid var(--color-accent-tint-strong)",
    backgroundColor: "var(--color-bg-panel)",

    "& > .submission-review-header": {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "0.6rem",
    },

    "& .submission-review-meta": {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      gap: "0.5rem",
      fontSize: "0.82rem",
    },

    "& .submission-meta-chip": {
      padding: "0.12rem 0.45rem",
      borderRadius: "999px",
      backgroundColor: "var(--color-bg-surface)",
      border: "1px solid var(--color-border-subtle)",
      fontSize: "0.74rem",
    },

    "& .submission-meta-comment": {
      color: "var(--color-text-secondary)",
      fontSize: "0.78rem",
    },

    "& .submission-hash-badge": {
      padding: "0.14rem 0.5rem",
      borderRadius: "999px",
      fontSize: "0.72rem",
      fontWeight: 600,

      "&.ok": {
        backgroundColor: "var(--color-success-bg)",
        color: "var(--color-status-running)",
        border: "1px solid var(--color-status-running)",
      },

      "&.warn": {
        backgroundColor: "var(--color-error-bg)",
        color: "var(--color-status-stopped)",
        border: "1px solid var(--color-status-stopped)",
      },
    },

    "& .submission-review-controls": {
      display: "inline-flex",
      alignItems: "center",
      gap: "0.45rem",
    },

    "& > .submission-warnings": {
      margin: 0,
      padding: "0.5rem 0.75rem 0.5rem 1.4rem",
      borderRadius: "0.35rem",
      border: "1px solid var(--color-status-stopped)",
      backgroundColor: "var(--color-error-bg)",
      color: "var(--color-status-stopped)",
      fontSize: "0.78rem",
    },

    "& > .submission-table-wrap": {
      overflowX: "auto",
      border: "1px solid var(--color-border-subtle)",
      borderRadius: "0.375rem",
      backgroundColor: "var(--color-bg-surface)",
    },

    "& .submission-review-table": {
      width: "100%",
      borderCollapse: "collapse",
      fontSize: "0.78rem",

      "& th, & td": {
        padding: "0.4rem 0.6rem",
        textAlign: "left",
        borderBottom: "1px solid var(--color-border-subtle)",
      },

      "& th": {
        fontWeight: 600,
        color: "var(--color-text-secondary)",
        backgroundColor: "var(--color-bg-panel)",
      },
    },

    "& .submission-status-pill": {
      padding: "0.1rem 0.45rem",
      borderRadius: "999px",
      fontSize: "0.72rem",
      fontWeight: 600,
      border: "1px solid var(--color-border-subtle)",

      "&.verified": {
        color: "var(--color-status-running)",
        borderColor: "var(--color-status-running)",
      },

      "&.hash_mismatch, &.invalid_circuit, &.unknown_quest": {
        color: "var(--color-status-stopped)",
        borderColor: "var(--color-status-stopped)",
      },

      "&.missing_submission": {
        color: "var(--color-text-muted)",
      },
    },

    "& .submission-eval-text.pass": {
      color: "var(--color-status-running)",
      fontWeight: 600,
    },

    "& .submission-eval-text.fail": {
      color: "var(--color-status-stopped)",
      fontWeight: 600,
    },

    "& .submission-eval-pending": {
      color: "var(--color-text-muted)",
    },

    "& .submission-open-link": {
      color: "var(--color-accent-primary)",
      textDecoration: "none",
      fontWeight: 600,

      "&:hover": {
        textDecoration: "underline",
      },
    },
  },
});

export default QuestSubmissionPanel;
