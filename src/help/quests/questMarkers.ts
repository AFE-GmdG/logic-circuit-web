import type CircuitSymbol from "../../types/circuit/circuitSymbol";
import type LogicalCircuit from "../../types/circuit/logicalCircuit";

import type { QuestMarker } from "./questTypes";

const QUEST_MARKER_LINE_RE = /^@quest:(in|out|lock)(?::([^:\s]+)(?::(\d+))?)?$/i;

// Parst einen @quest:-Marker aus dem Kommentarfeld (note) eines Bauteils
export function parseQuestMarker(note: string | undefined): QuestMarker | null {
  if (!note) {
    return null;
  }

  const lines = note.split(/\r?\n/);
  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      continue;
    }

    const match = QUEST_MARKER_LINE_RE.exec(trimmed);
    if (!match) {
      continue;
    }

    const role = match[1]!.toLowerCase();
    if (role === "lock") {
      return { role: "lock" };
    }

    const portName = match[2]?.trim();
    if (!portName) {
      continue;
    }

    const rawBitWidth = match[3];
    if (rawBitWidth !== undefined) {
      const bitWidth = Number.parseInt(rawBitWidth, 10);
      if (!Number.isInteger(bitWidth) || bitWidth < 1 || bitWidth > 32) {
        continue;
      }
      return {
        role: role as "in" | "out",
        name: portName,
        bitWidth,
      };
    }

    return {
      role: role as "in" | "out",
      name: portName,
    };
  }

  return null;
}

// Extrahiert alle @quest:-Marker einer Schaltung indiziert nach circuitSymbolId
export function extractQuestMarkersFromCircuit(circuit: LogicalCircuit): Map<string, QuestMarker> {
  const markers = new Map<string, QuestMarker>();
  for (const symbol of circuit.circuitSymbols) {
    const marker = parseQuestMarker(symbol.circuit.note);
    if (marker) {
      markers.set(symbol.circuitSymbolId, marker);
    }
  }
  return markers;
}

export function isQuestLockedSymbol(symbol: CircuitSymbol): boolean {
  return parseQuestMarker(symbol.circuit.note) !== null;
}

export function stripQuestMarkerFromNote(note: string | undefined): string {
  if (!note) {
    return "";
  }
  return note
    .split(/\r?\n/)
    .filter((line) => !QUEST_MARKER_LINE_RE.test(line.trim()))
    .join("\n")
    .trim();
}
