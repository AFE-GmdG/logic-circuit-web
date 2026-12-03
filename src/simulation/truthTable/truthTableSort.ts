import type TruthState from "../../types/simulation/truthState";

export type TruthStateSortDescriptor = {
  key: string;
  kind: "input" | "output";
  index: number;
  direction: 1 | -1;
};

export function toggleTruthTableSortColumn(
  current: readonly TruthStateSortDescriptor[],
  column: { kind: "input" | "output"; index: number },
  extendWithShift: boolean,
): TruthStateSortDescriptor[] {
  const key = `${column.kind}:${column.index}`;
  if (extendWithShift) {
    const existingIndex = current.findIndex((item) => item.key === key);
    if (existingIndex === -1) {
      return [
        ...current,
        {
          key,
          kind: column.kind,
          index: column.index,
          direction: 1,
        },
      ];
    }
    const existing = current[existingIndex]!;
    if (existing.direction === 1) {
      return current.map((item, idx) =>
        idx === existingIndex ? { ...item, direction: -1 } : item,
      );
    }
    return current.filter((_, idx) => idx !== existingIndex);
  }

  const existing = current.find((item) => item.key === key);
  if (!existing) {
    return [
      {
        key,
        kind: column.kind,
        index: column.index,
        direction: 1,
      },
    ];
  }
  if (existing.direction === 1) {
    return [
      {
        key,
        kind: column.kind,
        index: column.index,
        direction: -1,
      },
    ];
  }
  return [];
}

function readSortFieldValue(row: TruthState, descriptor: TruthStateSortDescriptor): number {
  if (descriptor.kind === "input") {
    return (row.input[descriptor.index] ?? 0) | 0;
  }
  if (row.output === null) {
    return 0;
  }
  return (row.output[descriptor.index] ?? 0) | 0;
}

export function sortTruthTableRows(
  rows: readonly TruthState[],
  sortList: readonly TruthStateSortDescriptor[],
): TruthState[] {
  if (sortList.length === 0) {
    return [...rows];
  }

  const copy = [...rows];
  copy.sort((a, b) => {
    for (const descriptor of sortList) {
      const valA = readSortFieldValue(a, descriptor);
      const valB = readSortFieldValue(b, descriptor);
      if (valA !== valB) {
        return (valA < valB ? -1 : 1) * descriptor.direction;
      }
    }
    return 0;
  });
  return copy;
}
