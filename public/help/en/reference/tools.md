# Analysis, Diagnostics & Export Tools

Logic Circuit Web includes built-in tools for verifying, measuring, and sharing your circuits.

## Truth Table {#truth-table}

Open the truth table via **`Ctrl + T`** or *Circuit → Truth Table...*. Combinational circuits are evaluated in a WebWorker up to `4096` rows and can be filtered with `validators` expressions.

## Oscilloscope {#oscilloscope}

Press **`Ctrl + O`** during simulation to open the floating timing diagram for all named probes (`CircuitProbe`), featuring bus blocks (`Hex`/`Dec`/`Bin`), expandable bit lanes, zoom, and measurement cursors.

## Usage Analysis {#usage-analysis}

The usage dialog lists all parent circuits that embed the current subcircuit hierarchically and jumps directly to any instance on click.

## Circuit Report {#circuit-report}

The circuit report summarizes project statistics, component counts, pins, and subcircuit hierarchy, with direct Markdown export.

## HDL Export {#hdl-export}

Via *File → Export to HDL...*, you can generate synthesizable code and testbenches for **Verilog / SystemVerilog**, **VHDL**, and **Nand2Tetris HDL**.
