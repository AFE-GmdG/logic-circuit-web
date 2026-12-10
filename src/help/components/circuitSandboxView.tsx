import React from "react";

import styled from "@emotion/styled";

import CanvasContext from "../../contexts/canvasContext";
import CanvasContextProvider from "../../contexts/canvasContext/provider";
import CircuitContext from "../../contexts/circuitContext";
import CircuitContextProvider from "../../contexts/circuitContext/provider";
import SimulationContext from "../../contexts/simulationContext";
import SimulationContextProvider from "../../contexts/simulationContext/provider";

import type CircuitProject from "../../types/circuit/circuitProject";

import { clampZoom } from "../../utils/coordinateSystem";
import { openSandboxInMainEditor } from "../../utils/sandboxHandoff";
import { serializeNativeProject } from "../../utils/storage/nativeProjectWriter";
import { parseProjectFileText } from "../../utils/storage/projectFileUtils";

import type { CircuitSandboxConfig, SandboxGridBounds } from "../helpCircuitLoader";
import {
  computeCircuitGridBounds,
  computeSandboxViewport,
  SANDBOX_PALETTE_SIDEBAR_THRESHOLD,
} from "../helpCircuitLoader";
import { getHelpUiStrings } from "../helpLocales";
import type { HelpLanguage } from "../types";
import SandboxMiniPalette from "./sandboxMiniPalette";

import CircuitCanvas from "../../components/circuitCanvas";

export type CircuitSandboxViewProps = Omit<React.ComponentPropsWithoutRef<"div">, "children"> & {
  initialProject: CircuitProject;
  initialCircuitId?: string;
  resetProject?: CircuitProject;
  config: CircuitSandboxConfig;
  helpLanguage: HelpLanguage;
  questMode?: boolean;
  allowFocusMode?: boolean;
  hideOpenInEditor?: boolean;
  onProjectChange?: (project: CircuitProject) => void;
  onReset?: () => void;
  headerActionsSlot?: React.ReactNode;
  footerSlot?: React.ReactNode;
};

type SandboxRuntimeInitProps = {
  stageRef: React.RefObject<HTMLDivElement | null>;
  bounds: SandboxGridBounds | null;
  zoom?: number;
  autoStart: boolean;
};

type SandboxToolbarProps = {
  initialProject: CircuitProject;
  resetProject?: CircuitProject;
  initialCircuitId?: string;
  config: CircuitSandboxConfig;
  helpLanguage: HelpLanguage;
  stageRef: React.RefObject<HTMLDivElement | null>;
  targetBounds: SandboxGridBounds | null;
  hasPalette: boolean;
  isSidebarPalette: boolean;
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  allowFocusMode: boolean;
  isFocused: boolean;
  onToggleFocus: () => void;
  hideOpenInEditor: boolean;
  onReset?: () => void;
  headerActionsSlot?: React.ReactNode;
};

type SandboxStageContentProps = {
  stageRef: React.RefObject<HTMLDivElement | null>;
  height: string;
  items: readonly CircuitSandboxConfig["palette"][number][];
  helpLanguage: HelpLanguage;
  showSidebar: boolean;
  zoom?: number;
};

type SandboxStatusBarProps = {
  helpLanguage: HelpLanguage;
  caption?: string;
};

function extractFileNameFromSrc(src: string): string | undefined {
  const normalized = src.trim().replace(/\\/g, "/");
  const lastSlash = normalized.lastIndexOf("/");
  const fileName = lastSlash >= 0 ? normalized.slice(lastSlash + 1) : normalized;
  return fileName || undefined;
}

const SandboxRuntimeInit: React.FC<SandboxRuntimeInitProps> = ({
  stageRef,
  bounds,
  zoom,
  autoStart,
}) => {
  const canvasContext = React.useContext(CanvasContext);
  const simulationContext = React.useContext(SimulationContext);
  const appliedViewportRef = React.useRef(false);
  const autoStartedRef = React.useRef(false);

  React.useEffect(
    () => {
      if (!canvasContext || appliedViewportRef.current) {
        return undefined;
      }

      const applyInitialViewport = (width: number, height: number): boolean => {
        if (appliedViewportRef.current) {
          return true;
        }
        if (bounds) {
          if (width <= 0 || height <= 0) {
            return false;
          }
          appliedViewportRef.current = true;
          canvasContext.setViewport(computeSandboxViewport(bounds, width, height, zoom));
          return true;
        }
        if (zoom !== undefined) {
          appliedViewportRef.current = true;
          canvasContext.setViewport((prev) => ({
            ...prev,
            zoom: clampZoom(zoom),
          }));
          return true;
        }
        appliedViewportRef.current = true;
        return true;
      };

      const stage = stageRef.current;
      if (stage && applyInitialViewport(stage.clientWidth, stage.clientHeight)) {
        return undefined;
      }

      if (!stage || typeof ResizeObserver === "undefined") {
        return undefined;
      }

      const observer = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry) {
          return;
        }
        if (applyInitialViewport(entry.contentRect.width, entry.contentRect.height)) {
          observer.disconnect();
        }
      });
      observer.observe(stage);

      return () => {
        observer.disconnect();
      };
    },
    [
      stageRef,
      bounds,
      zoom,
      canvasContext,
    ],
  );

  React.useEffect(
    () => {
      if (!autoStart || !simulationContext || autoStartedRef.current) {
        return undefined;
      }
      autoStartedRef.current = true;
      void simulationContext.startSimulation();
      return () => {
        void simulationContext.stopSimulation();
      };
    },
    [autoStart, simulationContext],
  );

  return null;
};

const SandboxProjectSync: React.FC<{ onProjectChange?: (project: CircuitProject) => void }> = ({
  onProjectChange,
}) => {
  const circuitContext = React.useContext(CircuitContext);
  const lastProjectRef = React.useRef<CircuitProject | null>(circuitContext?.project ?? null);

  React.useEffect(
    () => {
      if (!circuitContext || !onProjectChange) {
        return;
      }
      if (lastProjectRef.current === circuitContext.project) {
        return;
      }
      lastProjectRef.current = circuitContext.project;
      onProjectChange(circuitContext.project);
    },
    [circuitContext, onProjectChange],
  );

  return null;
};

const SandboxToolbar: React.FC<SandboxToolbarProps> = ({
  initialProject,
  resetProject,
  initialCircuitId,
  config,
  helpLanguage,
  stageRef,
  targetBounds,
  hasPalette,
  isSidebarPalette,
  isSidebarOpen,
  onToggleSidebar,
  allowFocusMode,
  isFocused,
  onToggleFocus,
  hideOpenInEditor,
  onReset,
  headerActionsSlot,
}) => {
  const circuitContext = React.useContext(CircuitContext);
  const simulationContext = React.useContext(SimulationContext);
  const canvasContext = React.useContext(CanvasContext);
  const strings = getHelpUiStrings(helpLanguage);
  const isSimulating = simulationContext?.isSimulating ?? false;

  const handleReset = React.useCallback(
    async () => {
      if (simulationContext?.isSimulating) {
        await simulationContext.stopSimulation();
      }
      if (!circuitContext) {
        return;
      }

      const resetSource = resetProject ?? initialProject;
      const { project: freshProject } = parseProjectFileText(serializeNativeProject(resetSource));
      circuitContext.loadProject(freshProject, { handle: null, fileName: null });
      if (
        initialCircuitId &&
        freshProject.logicalCircuits.some((circuit) => circuit.logicalCircuitId === initialCircuitId)
      ) {
        circuitContext.setCurrentCircuitId(initialCircuitId);
      }
      onReset?.();

      const stage = stageRef.current;
      if (canvasContext && targetBounds && stage && stage.clientWidth > 0 && stage.clientHeight > 0) {
        canvasContext.setViewport(
          computeSandboxViewport(targetBounds, stage.clientWidth, stage.clientHeight, config.zoom),
        );
      }
    },
    [
      canvasContext,
      circuitContext,
      config.zoom,
      initialCircuitId,
      initialProject,
      onReset,
      resetProject,
      simulationContext,
      stageRef,
      targetBounds,
    ],
  );

  const handleMaximize = React.useCallback(
    () => {
      if (!circuitContext) {
        return;
      }
      openSandboxInMainEditor(circuitContext.project, {
        circuitId: circuitContext.currentCircuit?.logicalCircuitId,
        fileName: extractFileNameFromSrc(config.src),
      });
    },
    [circuitContext, config.src],
  );

  return (
    <div className="sandbox-toolbar">
      <div className="sandbox-toolbar-left">
        {hasPalette && !isSidebarPalette && (
          <SandboxMiniPalette
            items={config.palette}
            helpLanguage={helpLanguage}
            disabled={isSimulating}
          />
        )}
        {hasPalette && isSidebarPalette && (
          <button
            type="button"
            className="sandbox-action-btn palette-toggle"
            data-active={isSidebarOpen ? "true" : "false"}
            aria-expanded={isSidebarOpen}
            onClick={onToggleSidebar}
            title={strings.sandboxPaletteToggle}
          >
            <svg
              viewBox="0 0 18 16"
              width="15"
              height="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M1.5 5h3" />
              <path d="M1.5 11h3" />
              <path d="M4.5 2.5h4.5a5.5 5.5 0 0 1 0 11H4.5V2.5z" />
              <path d="M14.5 8h2" />
            </svg>
            <span>{strings.sandboxPaletteTitle}</span>
          </button>
        )}
      </div>
      <div className="sandbox-toolbar-right">
        {headerActionsSlot}
        <button
          type="button"
          className="sandbox-action-btn"
          onClick={() => {
            void handleReset();
          }}
          title={strings.sandboxReset}
        >
          <svg
            viewBox="0 0 16 16"
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 7a5 5 0 1 1 1.4 3.5" />
            <path d="M3 3.5V7h3.5" />
          </svg>
          <span>{strings.sandboxReset}</span>
        </button>
        {allowFocusMode && (
          <button
            type="button"
            className="sandbox-action-btn"
            data-active={isFocused ? "true" : "false"}
            onClick={onToggleFocus}
            title={isFocused ? strings.sandboxFocusExit : strings.sandboxFocusEnter}
          >
            <svg
              viewBox="0 0 16 16"
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {isFocused ? (
                <>
                  <path d="M6 2.5V6H2.5" />
                  <path d="M10 2.5V6h3.5" />
                  <path d="M6 13.5V10H2.5" />
                  <path d="M10 13.5V10h3.5" />
                </>
              ) : (
                <>
                  <path d="M2.5 6V2.5H6" />
                  <path d="M10 2.5h3.5V6" />
                  <path d="M2.5 10v3.5H6" />
                  <path d="M10 13.5h3.5V10" />
                </>
              )}
            </svg>
            <span>{isFocused ? strings.sandboxFocusExit : strings.sandboxFocusEnter}</span>
          </button>
        )}
        {!hideOpenInEditor && (
          <button
            type="button"
            className="sandbox-action-btn primary"
            onClick={handleMaximize}
            title={strings.sandboxMaximize}
          >
            <svg
              viewBox="0 0 16 16"
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9.5 2.5h4v4" />
              <path d="M13.5 2.5L8 8" />
              <path d="M6.5 3.5H3.5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-3" />
            </svg>
            <span>{strings.sandboxMaximize}</span>
          </button>
        )}
      </div>
    </div>
  );
};

const SandboxStageContent: React.FC<SandboxStageContentProps> = ({
  stageRef,
  height,
  items,
  helpLanguage,
  showSidebar,
  zoom,
}) => {
  const circuitContext = React.useContext(CircuitContext);
  const canvasContext = React.useContext(CanvasContext);
  const simulationContext = React.useContext(SimulationContext);
  const strings = getHelpUiStrings(helpLanguage);
  const isSimulating = simulationContext?.isSimulating ?? false;
  const circuits = circuitContext?.project.logicalCircuits ?? [];
  const currentCircuit = circuitContext?.currentCircuit ?? null;
  const prevCircuitIdRef = React.useRef<string | null>(currentCircuit?.logicalCircuitId ?? null);

  React.useEffect(
    () => {
      const nextId = currentCircuit?.logicalCircuitId ?? null;
      const prevId = prevCircuitIdRef.current;
      prevCircuitIdRef.current = nextId;
      if (!nextId || !prevId || nextId === prevId || !currentCircuit || !canvasContext) {
        return;
      }

      const stage = stageRef.current;
      const nextBounds = computeCircuitGridBounds(currentCircuit, 2);
      if (stage && nextBounds && stage.clientWidth > 0 && stage.clientHeight > 0) {
        canvasContext.setViewport(
          computeSandboxViewport(nextBounds, stage.clientWidth, stage.clientHeight, zoom),
        );
      }
    },
    [
      canvasContext,
      currentCircuit,
      stageRef,
      zoom,
    ],
  );

  return (
    <div ref={stageRef} className="sandbox-stage" style={{ height }}>
      <CircuitCanvas />
      {circuits.length > 1 && currentCircuit && (
        <div
          className={`sandbox-circuit-switcher ${showSidebar ? "sidebar-open" : ""}`}
          onMouseDown={(event) => event.stopPropagation()}
          onPointerDown={(event) => event.stopPropagation()}
        >
          <select
            className="sandbox-circuit-select"
            value={currentCircuit.logicalCircuitId}
            onChange={(event) => circuitContext?.setCurrentCircuitId(event.target.value)}
            aria-label={strings.sandboxCircuitSelect}
            title={strings.sandboxCircuitSelect}
          >
            {circuits.map((circuit) => (
              <option key={circuit.logicalCircuitId} value={circuit.logicalCircuitId}>
                {circuit.name || circuit.logicalCircuitId}
              </option>
            ))}
          </select>
        </div>
      )}
      {showSidebar && (
        <SandboxMiniPalette
          className="sandbox-palette-drawer"
          layout="sidebar"
          items={items}
          helpLanguage={helpLanguage}
          disabled={isSimulating}
        />
      )}
    </div>
  );
};

const SandboxStatusBar: React.FC<SandboxStatusBarProps> = ({ helpLanguage, caption }) => {
  const simulationContext = React.useContext(SimulationContext);
  const strings = getHelpUiStrings(helpLanguage);
  const isSimulating = simulationContext?.isSimulating ?? false;
  const isRunning = simulationContext?.isRunning ?? false;
  const isPaused = simulationContext?.isPaused ?? false;

  const statusLabel = isRunning
    ? strings.sandboxStatusRunning
    : isPaused
      ? strings.sandboxStatusPaused
      : strings.sandboxStatusStopped;
  const statusKind = isRunning ? "running" : isPaused ? "paused" : "stopped";

  const handlePlay = React.useCallback(
    () => {
      if (!simulationContext || isRunning) {
        return;
      }
      void simulationContext.startSimulation();
    },
    [isRunning, simulationContext],
  );

  const handleStepOrPause = React.useCallback(
    () => {
      if (!simulationContext) {
        return;
      }
      if (isRunning) {
        simulationContext.pauseSimulation();
        return;
      }
      void simulationContext.step(1);
    },
    [isRunning, simulationContext],
  );

  const handleStop = React.useCallback(
    () => {
      if (!simulationContext || !isSimulating) {
        return;
      }
      void simulationContext.stopSimulation();
    },
    [isSimulating, simulationContext],
  );

  return (
    <div className="sandbox-statusbar" role="toolbar" aria-label={statusLabel}>
      <div className="simulation-group">
        <button
          type="button"
          className={`sim-btn play-btn ${isRunning ? "disabled" : ""}`}
          disabled={isRunning}
          onClick={handlePlay}
          title={strings.sandboxPlay}
          aria-label={strings.sandboxPlay}
        >
          <svg viewBox="0 0 24 24" className="sim-icon" aria-hidden="true">
            <path d="M8 5v14l11-7z" fill="currentColor" />
          </svg>
        </button>

        <button
          type="button"
          className={`sim-btn step-btn ${isSimulating && isPaused ? "active" : ""}`}
          onClick={handleStepOrPause}
          title={isRunning ? strings.sandboxPause : strings.sandboxStep}
          aria-label={isRunning ? strings.sandboxPause : strings.sandboxStep}
        >
          <svg viewBox="0 0 24 24" className="sim-icon" aria-hidden="true">
            <path
              d={isRunning ? "M6 19h4V5H6v14zm8-14v14h4V5h-4z" : "M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"}
              fill="currentColor"
            />
          </svg>
        </button>

        <button
          type="button"
          className={`sim-btn stop-btn ${!isSimulating ? "disabled" : ""}`}
          disabled={!isSimulating}
          onClick={handleStop}
          title={strings.sandboxStop}
          aria-label={strings.sandboxStop}
        >
          <svg viewBox="0 0 24 24" className="sim-icon" aria-hidden="true">
            <path d="M6 6h12v12H6z" fill="currentColor" />
          </svg>
        </button>
      </div>

      {caption && (
        <>
          <span className="sandbox-status-sep" aria-hidden="true">|</span>
          <span className="sandbox-caption-text">{caption}</span>
        </>
      )}

      <span className="sim-status" data-status={statusKind}>
        <span className="sim-status-dot" aria-hidden="true" />
        <span>{statusLabel}</span>
      </span>
    </div>
  );
};

const CircuitSandboxView = styled(({
  initialProject,
  initialCircuitId,
  resetProject,
  config,
  helpLanguage,
  questMode = false,
  allowFocusMode = questMode,
  hideOpenInEditor = questMode,
  onProjectChange,
  onReset,
  headerActionsSlot,
  footerSlot,
  ...other
}: CircuitSandboxViewProps) => {
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
  const [isFocused, setIsFocused] = React.useState(false);

  React.useEffect(
    () => {
      if (!isFocused || typeof window === "undefined") {
        return undefined;
      }
      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          setIsFocused(false);
        }
      };
      window.addEventListener("keydown", handleKeyDown);
      return () => {
        window.removeEventListener("keydown", handleKeyDown);
      };
    },
    [isFocused],
  );

  const hasPalette = !config.readOnly && config.palette.length > 0;
  const isSidebarPalette = hasPalette && config.palette.length > SANDBOX_PALETTE_SIDEBAR_THRESHOLD;

  const targetBounds = React.useMemo(
    () => {
      if (config.bounds) {
        return config.bounds;
      }
      const targetId = initialCircuitId
        ?? initialProject.project?.startupCircuitId
        ?? initialProject.logicalCircuits[0]?.logicalCircuitId;
      const activeCircuit = initialProject.logicalCircuits.find(
        (circuit) => circuit.logicalCircuitId === targetId,
      ) ?? initialProject.logicalCircuits[0];

      return activeCircuit ? computeCircuitGridBounds(activeCircuit, 2) : null;
    },
    [
      config.bounds,
      initialProject,
      initialCircuitId,
    ],
  );

  return (
    <div
      data-component="CircuitSandboxView"
      data-focused={isFocused ? "true" : undefined}
      onContextMenu={(event) => {
        event.preventDefault();
      }}
      {...other}
    >
      <CircuitContextProvider
        initialProject={initialProject}
        initialCircuitId={initialCircuitId}
        isSandbox={true}
        isQuestMode={questMode}
        initialCleanUpVisualization={config.cleanup}
        initialWireStateVisualization={config.wireStates}
      >
        <SimulationContextProvider>
          <CanvasContextProvider>
            <SandboxRuntimeInit
              stageRef={stageRef}
              bounds={targetBounds}
              zoom={config.zoom}
              autoStart={config.autoStart}
            />
            <SandboxProjectSync onProjectChange={onProjectChange} />
            <SandboxToolbar
              initialProject={initialProject}
              resetProject={resetProject}
              initialCircuitId={initialCircuitId}
              config={config}
              helpLanguage={helpLanguage}
              stageRef={stageRef}
              targetBounds={targetBounds}
              hasPalette={hasPalette}
              isSidebarPalette={isSidebarPalette}
              isSidebarOpen={isSidebarOpen}
              onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
              allowFocusMode={allowFocusMode}
              isFocused={isFocused}
              onToggleFocus={() => setIsFocused((prev) => !prev)}
              hideOpenInEditor={hideOpenInEditor}
              onReset={onReset}
              headerActionsSlot={headerActionsSlot}
            />
            <SandboxStageContent
              stageRef={stageRef}
              height={config.height}
              items={config.palette}
              helpLanguage={helpLanguage}
              showSidebar={isSidebarPalette && isSidebarOpen}
              zoom={config.zoom}
            />
            <SandboxStatusBar helpLanguage={helpLanguage} caption={config.caption} />
            {footerSlot && <div className="sandbox-footer-slot">{footerSlot}</div>}
          </CanvasContextProvider>
        </SimulationContextProvider>
      </CircuitContextProvider>
    </div>
  );
})({
  position: "relative",
  width: "100%",
  margin: "1.25rem 0",
  borderRadius: "0.5rem",
  border: "1px solid var(--color-border-subtle)",
  backgroundColor: "var(--color-bg-surface)",
  overflow: "hidden",

  "&[data-focused='true']": {
    position: "fixed",
    inset: "1rem",
    zIndex: 1200,
    margin: 0,
    display: "flex",
    flexDirection: "column",
    boxShadow: "0 12px 48px rgba(0, 0, 0, 0.55)",

    "& > .sandbox-stage": {
      flex: 1,
      minHeight: 0,
      height: "auto !important",
    },

    "& > .sandbox-footer-slot": {
      maxHeight: "36vh",
      overflowY: "auto",
    },
  },

  "& .sandbox-toolbar": {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.6rem",
    padding: "0.5rem 0.75rem",
    borderBottom: "1px solid var(--color-border-subtle)",
    backgroundColor: "var(--color-bg-panel)",
  },

  "& .sandbox-toolbar-left": {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "0.45rem",
    minWidth: 0,
  },

  "& .sandbox-toolbar-right": {
    display: "flex",
    alignItems: "center",
    gap: "0.45rem",
    marginLeft: "auto",
  },

  "& .sandbox-action-btn": {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.35rem",
    padding: "0.3rem 0.65rem",
    borderRadius: "0.35rem",
    border: "1px solid var(--color-border-subtle)",
    backgroundColor: "var(--color-bg-elevated)",
    color: "var(--color-text-primary)",
    fontSize: "0.78rem",
    fontWeight: 500,
    cursor: "pointer",
    whiteSpace: "nowrap",
    transition: "border-color 0.12s ease, background-color 0.12s ease",

    "&:hover": {
      borderColor: "var(--color-accent)",
      backgroundColor: "var(--color-bg-hover)",
    },

    "&.primary": {
      borderColor: "var(--color-accent)",
      color: "var(--color-accent-bright)",
    },

    "&.palette-toggle[data-active='true']": {
      borderColor: "var(--color-accent-primary)",
      backgroundColor: "var(--color-accent-tint)",
      color: "var(--color-accent-primary)",
    },
  },

  "& > .sandbox-stage": {
    position: "relative",
    display: "flex",
    width: "100%",
    minHeight: "14rem",
    overflow: "hidden",
  },

  "& .sandbox-palette-drawer": {
    position: "absolute",
    top: 0,
    left: 0,
    bottom: 0,
    zIndex: 6,
    width: "12.5rem",
    overflowY: "auto",
    borderRight: "1px solid var(--color-border-subtle)",
    backgroundColor: "var(--color-bg-surface)",
    boxShadow: "4px 0 16px rgba(0, 0, 0, 0.28)",
  },

  "& .sandbox-circuit-switcher": {
    position: "absolute",
    top: "0.6rem",
    left: "0.6rem",
    zIndex: 6,
    transition: "left 0.15s ease",

    "&.sidebar-open": {
      left: "13.1rem",
    },

    "& > .sandbox-circuit-select": {
      padding: "0.28rem 0.6rem",
      borderRadius: "0.375rem",
      border: "1px solid var(--color-border-strong)",
      backgroundColor: "var(--color-bg-elevated)",
      color: "var(--color-text-primary)",
      fontSize: "0.8rem",
      fontWeight: 500,
      cursor: "pointer",
      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.35)",

      "&:hover, &:focus-visible": {
        borderColor: "var(--color-accent-primary)",
        outline: "none",
      },
    },
  },

  "& .sandbox-statusbar": {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "0.6rem",
    minHeight: "2.25rem",
    padding: "0.35rem 0.75rem",
    borderTop: "1px solid var(--color-border-subtle)",
    backgroundColor: "var(--color-bg-surface)",
    fontSize: "0.8rem",
    color: "var(--color-text-secondary)",

    "& > .simulation-group": {
      display: "flex",
      alignItems: "center",
      gap: "0.35rem",

      "& > .sim-btn": {
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: "1.625rem",
        height: "1.625rem",
        padding: 0,
        backgroundColor: "var(--color-bg-elevated)",
        border: "1px solid var(--color-border-subtle)",
        borderRadius: "0.25rem",
        cursor: "pointer",
        transition: "all 0.15s ease",

        "& > .sim-icon": {
          width: "1rem",
          height: "1rem",
        },

        "&.play-btn": {
          color: "var(--color-status-running)",

          "&:hover:not(:disabled)": {
            backgroundColor: "var(--color-success-bg)",
            borderColor: "var(--color-status-running)",
          },

          "&.disabled, &:disabled": {
            opacity: 0.35,
            color: "var(--color-text-muted)",
            cursor: "not-allowed",
            borderColor: "var(--color-border-subtle)",
            backgroundColor: "transparent",
          },
        },

        "&.step-btn": {
          color: "var(--color-accent-primary)",

          "&:hover:not(:disabled)": {
            backgroundColor: "var(--color-accent-tint)",
            borderColor: "var(--color-accent-primary)",
          },

          "&.active": {
            backgroundColor: "var(--color-accent-tint-strong)",
            borderColor: "var(--color-accent-primary)",
          },
        },

        "&.stop-btn": {
          color: "var(--color-status-stopped)",

          "&:hover:not(:disabled)": {
            backgroundColor: "var(--color-error-bg)",
            borderColor: "var(--color-status-stopped)",
          },

          "&.disabled, &:disabled": {
            opacity: 0.35,
            color: "var(--color-text-muted)",
            cursor: "not-allowed",
            borderColor: "var(--color-border-subtle)",
            backgroundColor: "transparent",
          },
        },
      },
    },

    "& > .sandbox-status-sep": {
      color: "var(--color-border-strong)",
      userSelect: "none",
    },

    "& > .sandbox-caption-text": {
      minWidth: 0,
      color: "var(--color-text-secondary)",
      fontSize: "0.82rem",
    },

    "& > .sim-status": {
      display: "inline-flex",
      alignItems: "center",
      gap: "0.35rem",
      marginLeft: "auto",
      fontSize: "0.74rem",
      color: "var(--color-text-secondary)",
      whiteSpace: "nowrap",

      "& > .sim-status-dot": {
        width: "0.48rem",
        height: "0.48rem",
        borderRadius: "999px",
        backgroundColor: "var(--color-text-muted)",
      },

      "&[data-status='running'] > .sim-status-dot": {
        backgroundColor: "var(--color-status-running)",
      },

      "&[data-status='paused'] > .sim-status-dot": {
        backgroundColor: "var(--color-accent-primary)",
      },
    },
  },
});

export default CircuitSandboxView;
