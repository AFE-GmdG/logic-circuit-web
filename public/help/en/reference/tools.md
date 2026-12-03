# Analysis, Diagnostics & Export Tools

Logic Circuit Web includes built-in tools for verifying, measuring, and sharing your circuits. Follow the links below for full details on each tool:

## Truth Table {#truth-table}

Open the truth table via **`Ctrl + T`** or *Circuit → Truth Table...*. Combinational circuits are evaluated in a WebWorker up to `4096` rows and can be filtered with `validators` expressions.  
→ [Read chapter: Truth Tables & `validators` Filters](../analysis/truth-table.md)

## Oscilloscope {#oscilloscope}

Press **`Ctrl + O`** during simulation (or right-click any probe) to open the floating timing diagram for all named probes (`CircuitProbe`), featuring bus blocks (`Hex`/`Dec`/`Bin`), expandable bit lanes, zoom, and measurement cursors.  
→ [Read chapter: Oscilloscope & Probe History](../analysis/oscilloscope.md)

## Usage Analysis {#usage-analysis}

The usage dialog lists all parent circuits that embed the current subcircuit hierarchically and jumps directly to any instance on click.  
→ [Read chapter: Usage Analysis & Circuit Report](../analysis/reports-and-usage.md#usage-analysis)

## Circuit Report {#circuit-report}

The circuit report summarizes project statistics, component counts, pins, and subcircuit hierarchy, with direct Markdown export.  
→ [Read chapter: Usage Analysis & Circuit Report](../analysis/reports-and-usage.md#circuit-report)

## HDL Export {#hdl-export}

Via *File / Project → Export to HDL...*, you can generate synthesizable code and testbenches for **Verilog / SystemVerilog**, **VHDL**, and **Nand2Tetris HDL**.  
→ [Read chapter: HDL Export](../analysis/hdl-export.md)

## More Tools {#more-tools}

- [Simulation & Diagnostics](../analysis/simulation-and-diagnostics.md) (`F5`, `Shift+F5`, `F10`, oscillation diagnostics, running subcircuits)
- [Circuit Library & Standard ICs](../editor/library.md) (`*.lclib`, File System Access API, Library Edit Mode)
- [WebRTC Real-Time Collaboration](../collaboration/webrtc-collaboration.md) (5-minute invite links, roles, soft locks, snapshot simulation)
- [Streamable HTTP MCP & BYO SideCar](../collaboration/mcp-and-sidecar.md) (local dev mode, sidecar ZIP, client configurations)
- [MCP Tool Reference & AI Workflows](../collaboration/mcp-tools-and-prompts.md) (complete tool catalog & prompt examples)
