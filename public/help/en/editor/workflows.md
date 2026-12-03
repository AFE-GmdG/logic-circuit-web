# Workflows & Wiring

This chapter covers all core workflows in the circuit editor – from placing and rotating components to wiring, rubberbanding, text notes, and per-circuit Undo/Redo.

## Placing & Configuring Components

Drag a component – such as a switch `circuit-symbol:switch caption="Switch"`, a gate `circuit-symbol:and caption="AND"`, or an LED `circuit-symbol:led color=green state=ON1 caption="LED"` – from the component palette onto the schematic canvas.

- **Snap-to-Grid & Collision Check:** All components snap cleanly to the schematic grid, and overlapping placements are prevented automatically.
- **Configuring (`F2` / Double-Click):** Double-click directly on a component, press **`F2`** while it is selected, or use the context menu to open the [Properties Dialog](./interface.md#properties-dialog) for that component (bit width, input count, notations, keyboard shortcuts, or initial values). To edit the **active circuit's** properties, double-click the **circuit name above the canvas** or press **`F2`** with no component selected.

## Selecting, Moving & Rotating

- **Single & Multi-Selection:** Click a component or wire to select it. Drag a selection box on empty canvas space to select multiple elements at once; use **`Ctrl` + Click** to toggle individual items in the selection.
- **90° Rotation (`R` / `L`):** Press **`R`** (clockwise) or **`L`** (counter-clockwise) to rotate selected components by 90° around their parity-aligned rotation center – including while floating during paste or placement.

## Wiring, Splitting & Buses

- **Drawing Wires:** Click any pin and drag a wire to a target pin or directly onto an existing wire. Connecting onto an existing wire automatically creates a junction.
- **Splitting & Deleting Wires:** Select individual wire segments by clicking or box-selecting and remove them with **`Delete`**.
- **Multi-Bit Buses & Splitters:** Wires automatically adopt the bit width (`1..32` bits) of connected pins. Use the **Bus Splitter** `circuit-symbol:splitter` to bundle individual signals into a bus or split a bus back into separate bit ranges.

## Rubberbanding & Floating Mode (`Shift`)

When moving wired components, the editor supports two modes:

- **Rubberbanding (Default):** Connected wires stay attached to pins and stretch automatically as you move components.
- **Floating Mode (Hold `Shift`):** Hold **`Shift`** while dragging to detach selected components from their wires and reposition them freely. Elements pasted via **`Ctrl + V`** also start in floating mode until placed. When dropping from floating mode, the editor checks for collisions with existing components and prevents placement if an overlap occurs.

## Text Notes

Use **Text Notes** to document signal paths, truth tables, or design remarks directly on the schematic. Font family, line height, and grid dimensions can be configured in the properties dialog.

## Per-Circuit Undo & Redo

Each circuit (`LogicalCircuit`) maintains its own independent Undo/Redo history (**`Ctrl + Z`** / **`Ctrl + Y`**). Switching between a parent circuit and a subcircuit never mixes their edit histories.

## Related Chapters

- [File Formats & Clipboard](./files-and-formats.md)
- [Keyboard Shortcuts](./shortcuts.md)
