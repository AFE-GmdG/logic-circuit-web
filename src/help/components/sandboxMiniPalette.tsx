import React from "react";

import styled from "@emotion/styled";

import CircuitContext from "../../contexts/circuitContext";

import type DisplayColor from "../../types/circuit/displayColor";
import type PaletteGateType from "../../types/circuit/paletteGateType";
import type PaletteSelection from "../../types/circuit/paletteSelection";

import { getComponentLayout } from "../../utils/circuitLayout";
import { getPaletteGateItems } from "../../utils/componentCatalog";
import { GRID_SIZE } from "../../utils/coordinateSystem";
import { hideBrowserDragImage } from "../../utils/dragImage";

import type { SandboxPaletteEntry } from "../helpCircuitLoader";
import { getHelpUiStrings } from "../helpLocales";
import type { HelpLanguage } from "../types";

import SymbolRenderer from "../../components/symbols/symbolRenderer";

export type SandboxMiniPaletteProps = React.ComponentPropsWithoutRef<"div"> & {
  items: readonly SandboxPaletteEntry[];
  helpLanguage: HelpLanguage;
  disabled?: boolean;
  layout?: "inline" | "sidebar";
};

type PaletteCategoryKey = "io" | "displays" | "gates";

const PALETTE_LABELS: Partial<Record<PaletteGateType, { de: string; en: string }>> = {
  not: { de: "NOT", en: "NOT" },
  and: { de: "AND", en: "AND" },
  or: { de: "OR", en: "OR" },
  xor: { de: "XOR", en: "XOR" },
  nand: { de: "NAND", en: "NAND" },
  nor: { de: "NOR", en: "NOR" },
  xnor: { de: "XNOR", en: "XNOR" },
  triState1: { de: "Tri-1", en: "Tri-1" },
  triState2: { de: "Tri-2", en: "Tri-2" },
  clock: { de: "Takt", en: "Clock" },
  led: { de: "LED", en: "LED" },
  button: { de: "Taster", en: "Button" },
  constant: { de: "Konst.", en: "Const" },
  probe: { de: "Sonde", en: "Probe" },
  pinIn: { de: "Eingang", en: "Input" },
  pinOut: { de: "Ausgang", en: "Output" },
  sevenSegment: { de: "7-Seg", en: "7-Seg" },
  ledMatrix: { de: "Matrix", en: "Matrix" },
  sensor: { de: "Sensor", en: "Sensor" },
  sound: { de: "Ton", en: "Sound" },
  synthesizer: { de: "Synth", en: "Synth" },
  splitter: { de: "Splitter", en: "Splitter" },
  rom: { de: "ROM", en: "ROM" },
  ram: { de: "RAM", en: "RAM" },
  graphicsArray: { de: "Display", en: "Display" },
};

const LED_COLOR_LABELS: Record<DisplayColor, { de: string; en: string }> = {
  red: { de: "Rot", en: "Red" },
  yellow: { de: "Gelb", en: "Yellow" },
  green: { de: "Grün", en: "Green" },
  blue: { de: "Blau", en: "Blue" },
};

const MULTI_INPUT_GATES = new Set<PaletteGateType>(["and", "or", "xor", "nand", "nor", "xnor"]);

function getEntryLabel(entry: SandboxPaletteEntry, helpLanguage: HelpLanguage): string {
  if (entry.id === "switch" || (entry.type === "button" && entry.isToggle)) {
    return helpLanguage === "de" ? "Schalter" : "Switch";
  }
  if (entry.type === "button") {
    return helpLanguage === "de" ? "Taster" : "Button";
  }
  return PALETTE_LABELS[entry.type]?.[helpLanguage] ?? entry.type;
}

function getEntryTitle(entry: SandboxPaletteEntry, label: string, helpLanguage: HelpLanguage): string {
  if (entry.type === "led" && entry.id.startsWith("led-") && entry.color) {
    const colorLabel = LED_COLOR_LABELS[entry.color][helpLanguage];
    return `${label} (${colorLabel})`;
  }
  return label;
}

function buildSelectionForItem(
  entry: SandboxPaletteEntry,
  label: string,
  sandboxInstanceId?: string,
): PaletteSelection {
  const isPin = entry.type === "pinIn" || entry.type === "pinOut";
  return {
    type: entry.type,
    inputCount: MULTI_INPUT_GATES.has(entry.type) ? 2 : undefined,
    name: isPin ? (entry.type === "pinOut" ? "Q" : "X") : label,
    isToggle: entry.isToggle,
    color: entry.color,
    sandboxInstanceId,
  };
}

function groupPaletteItemsByCategory(
  items: readonly SandboxPaletteEntry[],
): { key: PaletteCategoryKey; items: SandboxPaletteEntry[] }[] {
  const entriesByType = new Map<PaletteGateType, SandboxPaletteEntry[]>();
  for (const entry of items) {
    const list = entriesByType.get(entry.type);
    if (list) {
      list.push(entry);
    } else {
      entriesByType.set(entry.type, [entry]);
    }
  }

  const assignedIds = new Set<string>();
  const groups: { key: PaletteCategoryKey; items: SandboxPaletteEntry[] }[] = [];

  for (const category of ["io", "displays", "gates"] as const) {
    const categoryItems: SandboxPaletteEntry[] = [];
    for (const catalogItem of getPaletteGateItems(category)) {
      const matching = entriesByType.get(catalogItem.type) ?? [];
      for (const entry of matching) {
        if (!assignedIds.has(entry.id)) {
          assignedIds.add(entry.id);
          categoryItems.push(entry);
        }
      }
    }
    if (categoryItems.length > 0) {
      groups.push({ key: category, items: categoryItems });
    }
  }

  const remaining = items.filter((entry) => !assignedIds.has(entry.id));
  if (remaining.length > 0) {
    const ioGroup = groups.find((group) => group.key === "io");
    if (ioGroup) {
      ioGroup.items.push(...remaining);
    } else {
      groups.push({ key: "io", items: remaining });
    }
  }

  return groups;
}

const SandboxMiniPalette = styled(({
  items,
  helpLanguage,
  disabled = false,
  layout = "inline",
  ...other
}: SandboxMiniPaletteProps) => {
  const circuitContext = React.useContext(CircuitContext);
  const idPrefix = React.useId();
  const strings = getHelpUiStrings(helpLanguage);
  const [collapsedCategories, setCollapsedCategories] = React.useState<Record<string, boolean>>(() => ({}));

  const categoryLabels: Record<PaletteCategoryKey, string> = {
    io: strings.sandboxCategoryIo,
    displays: strings.sandboxCategoryDisplays,
    gates: strings.sandboxCategoryGates,
  };

  const categoryGroups = React.useMemo(
    () => (layout === "sidebar" ? groupPaletteItemsByCategory(items) : []),
    [items, layout],
  );

  const handleDragStart = React.useCallback(
    (event: React.DragEvent<HTMLDivElement>, entry: SandboxPaletteEntry, label: string) => {
      if (disabled) {
        event.preventDefault();
        return;
      }

      const selection = buildSelectionForItem(entry, label, circuitContext?.sandboxInstanceId);
      event.dataTransfer.setData("application/json", JSON.stringify(selection));
      event.dataTransfer.effectAllowed = "copy";
      hideBrowserDragImage(event.dataTransfer);
      circuitContext?.setActivePaletteDrag?.(selection);
    },
    [circuitContext, disabled],
  );

  const handleDragEnd = React.useCallback(
    () => {
      circuitContext?.setActivePaletteDrag?.(null);
    },
    [circuitContext],
  );

  const renderChip = (entry: SandboxPaletteEntry) => {
    const label = getEntryLabel(entry, helpLanguage);
    const titleLabel = getEntryTitle(entry, label, helpLanguage);
    const inputCount = MULTI_INPUT_GATES.has(entry.type) ? 2 : undefined;
    const itemLayout = getComponentLayout(entry.type, {
      inputCount,
      color: entry.color,
    });
    const pixelWidth = itemLayout.gridWidth * GRID_SIZE;
    const pixelHeight = itemLayout.gridHeight * GRID_SIZE;

    return (
      <div
        key={entry.id}
        className="palette-chip"
        draggable={!disabled}
        data-disabled={disabled ? "true" : "false"}
        aria-disabled={disabled}
        onDragStart={(event) => handleDragStart(event, entry, label)}
        onDragEnd={handleDragEnd}
        title={disabled ? strings.sandboxPaletteDisabledHint : titleLabel}
      >
        <svg
          className="palette-icon"
          viewBox={`0 0 ${pixelWidth} ${pixelHeight}`}
          preserveAspectRatio="xMidYMid meet"
          aria-hidden="true"
        >
          <SymbolRenderer
            type={entry.type}
            symbolId={`${idPrefix}-${entry.id}`}
            inputCount={inputCount}
            isToggle={entry.isToggle}
            color={entry.color}
          />
        </svg>
        <span className="palette-label">{label}</span>
      </div>
    );
  };

  return (
    <div
      data-component="SandboxMiniPalette"
      data-layout={layout}
      role="toolbar"
      aria-label={strings.sandboxPaletteLabel}
      title={disabled ? strings.sandboxPaletteDisabledHint : strings.sandboxPaletteLabel}
      onPointerDown={(event) => {
        if (layout === "sidebar") {
          event.stopPropagation();
        }
      }}
      {...other}
    >
      {layout === "sidebar"
        ? categoryGroups.map((group) => {
          const isCollapsed = Boolean(collapsedCategories[group.key]);
          return (
            <div key={group.key} className="palette-category">
              <button
                type="button"
                className="palette-category-header"
                aria-expanded={!isCollapsed}
                onClick={() => {
                  setCollapsedCategories((prev) => ({
                    ...prev,
                    [group.key]: !prev[group.key],
                  }));
                }}
              >
                <span className="category-chevron" aria-hidden="true">
                  {isCollapsed ? "▸" : "▾"}
                </span>
                <span>{categoryLabels[group.key]}</span>
              </button>
              {!isCollapsed && (
                <div className="palette-category-items">
                  {group.items.map(renderChip)}
                </div>
              )}
            </div>
          );
        })
        : items.map(renderChip)}
    </div>
  );
})({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "0.35rem",

  "&[data-layout='sidebar']": {
    flexDirection: "column",
    flexWrap: "nowrap",
    alignItems: "stretch",
    gap: "0.5rem",
    padding: "0.55rem",
  },

  "& .palette-category": {
    display: "flex",
    flexDirection: "column",
    gap: "0.3rem",
  },

  "& .palette-category-header": {
    display: "flex",
    alignItems: "center",
    gap: "0.3rem",
    padding: "0.2rem 0.25rem",
    border: "none",
    backgroundColor: "transparent",
    color: "var(--color-text-secondary)",
    fontSize: "0.72rem",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.03em",
    cursor: "pointer",
    textAlign: "left",

    "&:hover": {
      color: "var(--color-text-primary)",
    },

    "& > .category-chevron": {
      width: "0.75rem",
      fontSize: "0.7rem",
    },
  },

  "& .palette-category-items": {
    display: "flex",
    flexDirection: "column",
    gap: "0.25rem",
  },

  "& .palette-chip": {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.35rem",
    padding: "0.2rem 0.5rem",
    borderRadius: "0.35rem",
    border: "1px solid var(--color-border-subtle)",
    backgroundColor: "var(--color-bg-elevated)",
    color: "var(--color-text-primary)",
    fontSize: "0.78rem",
    fontWeight: 500,
    cursor: "grab",
    userSelect: "none",
    transition: "border-color 0.12s ease, background-color 0.12s ease",

    "&:hover:not([data-disabled='true'])": {
      borderColor: "var(--color-accent)",
      backgroundColor: "var(--color-bg-hover)",
    },

    "&:active:not([data-disabled='true'])": {
      cursor: "grabbing",
    },

    "&[data-disabled='true']": {
      opacity: 0.45,
      cursor: "not-allowed",
    },

    "& > .palette-icon": {
      width: "1.25rem",
      height: "1.25rem",
      flexShrink: 0,
      overflow: "visible",
    },

    "& > .palette-label": {
      lineHeight: 1.2,
      whiteSpace: "nowrap",
    },
  },
});

export default SandboxMiniPalette;
