# Memory (ROM & RAM)

For programs, lookup tables (LUTs), and mutable data, **Logic Circuit Web** provides configurable **ROM** and **RAM** components.

## ROM – Read-Only Memory (`rom`)

```circuit-symbol
type: rom
addressBitWidth: 4
dataBitWidth: 8
caption: ROM (4-bit address, 8-bit data)
```

A **ROM** (*Read-Only Memory*) continuously outputs the stored value at the currently addressed memory location.

- **Address Width:** **`1..16` bits** (supporting `2` up to `65,536` memory cells).
- **Data Width:** **`1..32` bits** per memory cell.
- **Initial Data:** In the [Properties Dialog](../editor/interface.md#properties-dialog) (`F2` / double-click), you can enter or edit initial hexadecimal cell contents.

## RAM – Random-Access Memory (`ram`)

```circuit-symbol
type: ram
addressBitWidth: 4
dataBitWidth: 8
caption: RAM (4-bit address, 8-bit data)
```

A **RAM** (*Random-Access Memory*) supports both reading and writing data at runtime:

- **Address & Data Width:** Like ROM, **`1..16` bits** address width and **`1..32` bits** data width.
- **Write Control:** Using the write/clock control pin (`Write`), the value present on the data input is stored into the currently addressed cell.
- **On-Start Mode:** When starting the simulation, RAM can initialize with **`random`**, **`zeros`**, **`ones`**, or predefined **`data`**.

## Live Memory Inspector

During an active simulation, **double-clicking a ROM, RAM, or GraphicsArray component** opens the [Live Memory Inspector](../editor/interface.md#memory-inspector). It lets you inspect memory contents in real time, track addresses, and edit individual cells while the simulation is running.
