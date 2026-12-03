# User Interface & Dialogs

This chapter describes the layout of the circuit editor, its workspace areas, and the core dialogs and inspection views.

## Workspace Overview

The **Logic Circuit Web** workspace consists of four main areas:

- **Header & Main Menu:** Provides the main menu (*File / Project*, *Edit*, *View*, *Circuit*, *Help*), the switcher for the active circuit in the project, and quick access to analysis tools, collaboration, MCP, and Online Help (`F1`).
- **Component Palette (Sidebar):** Toggle between **`Project`** (inputs/outputs, logic gates, memory, displays, custom subcircuits, and text notes) and **`Library`** (local circuit library `*.lclib` including built-in standard ICs). Each component shows a live SVG preview; an active library editing session is highlighted by color.
- **Schematic Canvas:** The zoomable and pannable circuit grid. Pan with the **middle mouse button** or hold **Space** while dragging; scroll the **mouse wheel** to zoom smoothly toward the cursor. During simulation, the canvas visualizes signal states along wires and live component overlays (such as LEDs, 7-segment displays, and switches).
- **Status Bar:** Docked at the bottom with simulation controls (*Play*, *Pause / Single Step `F10`*, *Stop*, clock frequency / *Max Speed*), live grid/pixel coordinates, selection counter, collaboration/MCP status, language switcher, and zoom controls including origin reset.

> **Note for embedded sandboxes in Online Help:** In Online Help, pressing **`Space`** scrolls the help page (standard browser behavior). To pan inside embedded mini-circuits, use the **middle mouse button** (in the main editor, **`Space` + drag** works as usual).

![Project and Library palette switcher](png/editor/project-library.en.png)

![Status bar with simulation controls, coordinates, and zoom](png/editor/statusbar.en.png)

## Project-Wide Search (`Ctrl + F`)

Press **`Ctrl + F`** to open project-wide search. It searches across all circuits in the project for component names, notations, pin labels, circuit names, and text notes. Clicking a match automatically switches to the corresponding circuit if needed and centers the canvas on the element.

## CleanUp Visualization

**CleanUp Visualization** highlights unused components as well as unused or partially wired multi-bit buses by dimming inactive parts and branches directly on the canvas. This makes it easy to spot which signals actually drive an output or display.

In the demo below, the path on the left (`A` & `1` → `AND` → yellow LED) is fully connected. On the right, the 4-bit bus between the two splitters only carries bit 0 (`1` → green LED), while the unused constant `1` (bit 1), the unconnected red LED (bit 2), and open bus branches appear dimmed:

```circuit-sandbox
src: lcweb/editor/cleanup-demo.lcweb
height: 300
cleanup: true
autoStart: false
palette: switch, constant, and, led-green, led-yellow, led-red, splitter
caption: CleanUp visualization – unused components and open bus bits appear dimmed
```

## Properties Dialog {#properties-dialog}

Use the Properties Dialog to configure individual components or the active circuit:

- **Components:** Double-click directly on the component, press **`F2`** while selected, or use the right-click context menu (bit width `1..32` bits, pin side, `Notation` labels, button shortcuts, sensor modes, and RAM/ROM initial data).
- **Active Circuit:** Double-click the **active circuit name above the canvas**, press **`F2`** with nothing selected, or choose *Circuit → Circuit Properties...* (name, description, category, symbol shape `Rectangular`, `Display`, `MUX`, `DEMUX`, `ALU`, `Flip-Flop`, `Display-Margins`, and pin order). Double-clicking empty canvas space intentionally does not open this dialog.

![Active circuit name above the canvas for circuit properties](png/editor/circuit-name.png)

## Options {#options}

In the **Options Dialog** (*View → Options...*), you can configure global application preferences:

- **Language:** Automatic browser detection or fixed selection (English / German).
- **Startup & Directories:** Default project directory via the File System Access API.
- **Collaboration & MCP:** Display name, cursor idle timeout, and custom sidecar URL.

## Memory Inspector {#memory-inspector}

During an active simulation, double-clicking a **RAM**, **ROM**, or **GraphicsArray** component opens the live memory inspector for real-time inspection and editing of memory cells.

## Related Chapters

- [Workflows & Wiring](./workflows.md)
- [File Formats & Clipboard](./files-and-formats.md)
- [Keyboard Shortcuts](./shortcuts.md)
