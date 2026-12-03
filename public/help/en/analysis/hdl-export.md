# HDL Export (Verilog, VHDL & Nand2Tetris) {#hdl-export}

Via *File / Project → Export to HDL...*, you can generate synthesizable hardware description code along with matching testbenches and test scripts from your schematics.

## Target Formats {#formats}

| Target Format | File Extensions | Highlights |
| :--- | :--- | :--- |
| **Verilog / SystemVerilog** | `.sv`, `_TestBench.sv` | Generates SystemVerilog modules including RAM/ROM submodules and testbenches. |
| **VHDL** | `.vhd`, `_tb.vhd` | Generates IEEE `std_logic_1164` / `numeric_std` entities, `rtl` architectures (with VHDL-93-compatible concatenation signals), and testbenches. |
| **Nand2Tetris HDL** | `.hdl`, `.tst`, `.cmp` | Automatically decomposes multi-input, `NOR`, and `XNOR` gates into 2-input chips (`FixBigGates`), maps memory to `RAM8`–`RAM16K` / `ROM32K`, and creates `.tst` / `.cmp` verification files. |

---

## Export Scope {#scope}

- **Current Circuit:** Exports only the currently open circuit.
- **Current Circuit with Subcircuits:** Exports the active circuit together with all recursively embedded subcircuits.
- **Flagged Circuits (`exportToHDL`):** Exports all circuits in the project whose **Export to HDL** property is enabled.

---

## Export Options, Validation & Saving {#options-and-saving}

- **Generate testbench / test script:** Generates test vectors (automatically extracted from the truth table up to `16` input bits for combinational circuits) as `_TestBench.sv`, `_tb.vhd`, or `.tst`/`.cmp`.
- **Comment component coordinates:** Inserts canvas coordinates as comments to make tracing generated logic back to schematic symbols easy.
- **Automatically fix identifier names:** Sanitizes invalid or reserved circuit and pin names into valid HDL identifiers.
- **Netlist validation & live preview:** Before emitting code, the exporter validates the topologically sorted netlist (including `Splitter` bit-range propagation, loop detection, and jam collision checks) and reports any diagnostics. You can inspect all files across the **`HDL`**, **`Test`**, and **`CMP`** tabs, copy code to the clipboard, download single files, or write the entire set to a local folder via the File System Access API.
