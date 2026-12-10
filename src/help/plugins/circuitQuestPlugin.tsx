import React from "react";

import styled from "@emotion/styled";

import type CircuitProject from "../../types/circuit/circuitProject";

import { serializeNativeProject } from "../../utils/storage/nativeProjectWriter";
import { parseProjectFileText } from "../../utils/storage/projectFileUtils";

import {
  parseCircuitSandboxConfig,
  resolveInitialCircuitId,
  type CircuitSandboxConfig,
} from "../helpCircuitLoader";
import { getHelpUiStrings } from "../helpLocales";
import type { MarkdownPluginProps } from "./pluginRegistry";
import { useQuestAssetContext } from "../quests/questAssetContext";
import { loadQuestBundle, resolveQuestLocalizedText } from "../quests/questLoader";
import type { QuestDefinition } from "../quests/questTypes";
import {
  deleteQuestWorkState,
  getQuestWorkState,
  saveQuestWorkState,
} from "../quests/questWorkState";

import QuestTestRunnerPanel from "../components/questTestRunnerPanel";

const LazyCircuitSandboxView = React.lazy(() => import("../components/circuitSandboxView"));

export type CircuitQuestPluginProps = Omit<React.ComponentPropsWithoutRef<"div">, "children"> & MarkdownPluginProps;

type QuestLoadState =
  | { kind: "loading" }
  | {
    kind: "ready";
    quest: QuestDefinition;
    questHash: string;
    starterProject: CircuitProject;
    config: CircuitSandboxConfig;
  }
  | { kind: "error"; message: string };

const WORKSTATE_SAVE_DEBOUNCE_MS = 500;

const CircuitQuestPlugin = styled(({
  language: _language,
  rawContent: _rawContent,
  params,
  helpLanguage,
  currentDocPath: _currentDocPath,
  ...other
}: CircuitQuestPluginProps) => {
  const [reloadNonce, setReloadNonce] = React.useState(0);
  const [loadState, setLoadState] = React.useState<QuestLoadState>({ kind: "loading" });
  const [restoredFromWorkState, setRestoredFromWorkState] = React.useState(false);
  const { resolver, reviewSession } = useQuestAssetContext();
  const saveTimerRef = React.useRef<number | null>(null);

  const ui = React.useMemo(
    () => getHelpUiStrings(helpLanguage),
    [helpLanguage],
  );

  const questPath = params.quest?.trim() ?? "";
  const heightOverride = params.height?.trim() || "34rem";
  const captionOverride = params.caption?.trim();

  React.useEffect(
    () => () => {
      if (saveTimerRef.current !== null && typeof window !== "undefined") {
        window.clearTimeout(saveTimerRef.current);
      }
    },
    [],
  );

  React.useEffect(
    () => {
      if (!questPath) {
        setLoadState({ kind: "error", message: "Parameter 'quest' fehlt." });
        return undefined;
      }

      let cancelled = false;
      setLoadState({ kind: "loading" });

      void (async () => {
        const bundle = await loadQuestBundle(questPath, resolver);
        const { quest, starterProject, questHash } = bundle;
        const sandboxParams: Record<string, string> = {
          src: quest.starterSrc,
          height: heightOverride,
          palette: quest.palette.join(", "),
          autoStart: "false",
          wireStates: "true",
        };
        if (quest.circuitId) {
          sandboxParams.circuit = quest.circuitId;
        }
        if (captionOverride) {
          sandboxParams.caption = captionOverride;
        } else {
          sandboxParams.caption = resolveQuestLocalizedText(quest.title, helpLanguage);
        }

        const parsedConfig = parseCircuitSandboxConfig(sandboxParams);
        if (!parsedConfig.ok) {
          throw new Error(parsedConfig.error);
        }

        if (cancelled) {
          return;
        }

        setLoadState({
          kind: "ready",
          quest,
          questHash,
          starterProject,
          config: parsedConfig.config,
        });
      })().catch((error: unknown) => {
        if (cancelled) {
          return;
        }
        const message = error instanceof Error ? error.message : String(error);
        setLoadState({ kind: "error", message });
      });

      return () => {
        cancelled = true;
      };
    },
    [
      captionOverride,
      heightOverride,
      helpLanguage,
      questPath,
      reloadNonce,
      resolver,
    ],
  );

  const reviewEntry = React.useMemo(
    () => {
      if (!reviewSession || loadState.kind !== "ready") {
        return null;
      }
      return (
        reviewSession.entriesByQuestHash[loadState.questHash] ??
        reviewSession.entriesByQuestId[loadState.quest.id] ??
        null
      );
    },
    [loadState, reviewSession],
  );

  const resolvedSandboxData = React.useMemo(
    () => {
      if (loadState.kind !== "ready") {
        return null;
      }
      const { quest, starterProject, questHash } = loadState;

      if (reviewSession) {
        const reviewProject = reviewEntry?.project ?? starterProject;
        return {
          initialProject: reviewProject,
          initialCircuitId: resolveInitialCircuitId(reviewProject, quest.circuitId),
          fromWorkState: false,
        };
      }

      const saved = getQuestWorkState(questHash);
      if (saved) {
        try {
          const parsed = parseProjectFileText(saved.circuitText).project;
          return {
            initialProject: parsed,
            initialCircuitId: resolveInitialCircuitId(parsed, quest.circuitId),
            fromWorkState: true,
          };
        } catch {
          // Fallback auf Starter-Schaltung bei defektem Arbeitsstand
        }
      }

      return {
        initialProject: starterProject,
        initialCircuitId: resolveInitialCircuitId(starterProject, quest.circuitId),
        fromWorkState: false,
      };
    },
    [
      loadState,
      reviewEntry,
      reviewSession,
    ],
  );

  React.useEffect(
    () => {
      setRestoredFromWorkState(Boolean(resolvedSandboxData?.fromWorkState));
    },
    [resolvedSandboxData],
  );

  const persistProjectNow = React.useCallback(
    (project: CircuitProject) => {
      if (loadState.kind !== "ready" || reviewSession) {
        return;
      }
      const circuitText = serializeNativeProject(project);
      saveQuestWorkState({
        questHash: loadState.questHash,
        questId: loadState.quest.id,
        circuitText,
      });
    },
    [loadState, reviewSession],
  );

  const handleProjectChange = React.useCallback(
    (project: CircuitProject) => {
      if (loadState.kind !== "ready" || reviewSession) {
        return;
      }
      if (saveTimerRef.current !== null && typeof window !== "undefined") {
        window.clearTimeout(saveTimerRef.current);
      }
      if (typeof window !== "undefined") {
        saveTimerRef.current = window.setTimeout(() => {
          saveTimerRef.current = null;
          persistProjectNow(project);
        }, WORKSTATE_SAVE_DEBOUNCE_MS);
      } else {
        persistProjectNow(project);
      }
    },
    [
      loadState,
      persistProjectNow,
      reviewSession,
    ],
  );

  const handleBeforeEvaluate = React.useCallback(
    (project: CircuitProject) => {
      if (saveTimerRef.current !== null && typeof window !== "undefined") {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      persistProjectNow(project);
    },
    [persistProjectNow],
  );

  const handleReset = React.useCallback(
    () => {
      if (saveTimerRef.current !== null && typeof window !== "undefined") {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      if (loadState.kind !== "ready" || reviewSession) {
        return;
      }
      deleteQuestWorkState(loadState.questHash);
      setRestoredFromWorkState(false);
    },
    [loadState, reviewSession],
  );

  const handleRetry = React.useCallback(
    () => {
      setReloadNonce((prev) => prev + 1);
    },
    [],
  );

  if (loadState.kind === "error") {
    return (
      <div data-component="CircuitQuestPlugin" className="quest-status-card error" role="alert" {...other}>
        <div className="quest-status-title">{ui.questError}</div>
        <div className="quest-status-detail">{loadState.message}</div>
        {questPath && (
          <button type="button" className="quest-retry-btn" onClick={handleRetry}>
            {ui.questRetry}
          </button>
        )}
      </div>
    );
  }

  if (loadState.kind !== "ready" || !resolvedSandboxData) {
    return (
      <div data-component="CircuitQuestPlugin" className="quest-status-card" role="status" {...other}>
        {ui.questLoading}
      </div>
    );
  }

  return (
    <div data-component="CircuitQuestPlugin" {...other}>
      {reviewSession && (
        <div
          className={`quest-context-banner ${reviewEntry?.status === "hash_mismatch" ? "warning" : "review"}`}
          role="status"
        >
          <span>{ui.questReviewNotice}</span>
          {reviewEntry?.status === "hash_mismatch" && (
            <strong>{` — ${ui.questReviewHashMismatch}`}</strong>
          )}
          {reviewEntry?.status === "missing_submission" && (
            <strong>{` — ${ui.questReviewMissing}`}</strong>
          )}
        </div>
      )}
      {!reviewSession && restoredFromWorkState && (
        <div className="quest-context-banner restored" role="status">
          {ui.questWorkStateRestored}
        </div>
      )}
      <React.Suspense
        fallback={(
          <div className="quest-status-card" role="status">
            {ui.questLoading}
          </div>
        )}
      >
        <LazyCircuitSandboxView
          key={`${loadState.questHash}:${reviewSession?.id ?? "local"}`}
          initialProject={resolvedSandboxData.initialProject}
          initialCircuitId={resolvedSandboxData.initialCircuitId}
          resetProject={loadState.starterProject}
          config={loadState.config}
          helpLanguage={helpLanguage}
          questMode={true}
          allowFocusMode={true}
          hideOpenInEditor={true}
          onProjectChange={handleProjectChange}
          onReset={handleReset}
          footerSlot={(
            <QuestTestRunnerPanel
              quest={loadState.quest}
              helpLanguage={helpLanguage}
              onBeforeEvaluate={handleBeforeEvaluate}
              readOnlyProgress={Boolean(reviewSession)}
            />
          )}
        />
      </React.Suspense>
    </div>
  );
})({
  margin: "1.25rem 0",

  "& > .quest-context-banner": {
    marginBottom: "0.5rem",
    padding: "0.45rem 0.75rem",
    borderRadius: "0.4rem",
    fontSize: "0.8rem",
    border: "1px solid var(--color-border-subtle)",
    backgroundColor: "var(--color-bg-panel)",
    color: "var(--color-text-secondary)",

    "&.review": {
      borderColor: "var(--color-accent-tint-strong)",
      backgroundColor: "var(--color-accent-primary-bg)",
      color: "var(--color-accent-primary)",
    },

    "&.warning": {
      borderColor: "var(--color-status-stopped)",
      backgroundColor: "var(--color-error-bg)",
      color: "var(--color-status-stopped)",
    },

    "&.restored": {
      borderColor: "var(--color-status-running)",
      color: "var(--color-status-running)",
    },
  },

  "& > .quest-status-card": {
    padding: "1rem 1.15rem",
    borderRadius: "0.5rem",
    border: "1px solid var(--color-border-subtle)",
    backgroundColor: "var(--color-bg-panel)",
    color: "var(--color-text-secondary)",
    fontSize: "0.86rem",

    "&.error": {
      borderColor: "var(--color-status-stopped)",
      backgroundColor: "var(--color-error-bg)",
      color: "var(--color-status-stopped)",
    },

    "& > .quest-status-title": {
      fontWeight: 600,
      marginBottom: "0.3rem",
    },

    "& > .quest-status-detail": {
      fontFamily: "var(--font-family-mono)",
      fontSize: "0.78rem",
      marginBottom: "0.6rem",
    },

    "& > .quest-retry-btn": {
      padding: "0.35rem 0.75rem",
      borderRadius: "0.35rem",
      border: "1px solid var(--color-status-stopped)",
      backgroundColor: "transparent",
      color: "var(--color-status-stopped)",
      fontSize: "0.8rem",
      fontWeight: 600,
      cursor: "pointer",
    },
  },
});

export default CircuitQuestPlugin;
