# User Interface & Dialogs

This chapter provides a concise overview of the main dialogs and settings in the circuit editor.

## Properties Dialog {#properties-dialog}

Double-click a component or press **`F2`** to edit the properties of the selected component or active circuit:

- **Circuits:** Name, description, category, symbol shape (`Rectangular`, `Display`, `MUX`, `DEMUX`, `ALU`, `Flip-Flop`), and pin order.
- **Components:** Bit width (`1..32` bits), pin side, notation labels, button shortcuts, sensor modes, and RAM/ROM initial data.

## Options {#options}

In the **Options Dialog** (*View → Options...*), you can configure global application preferences:

- **Language:** Automatic browser detection or fixed selection (German / English).
- **Startup & Directories:** Default project directory via the File System Access API.
- **Collaboration & MCP:** Display name, cursor idle timeout, and custom sidecar URL.

## Memory Inspector {#memory-inspector}

During an active simulation, double-clicking a **RAM**, **ROM**, or **GraphicsArray** component opens the live memory inspector for real-time inspection and editing of memory cells.
