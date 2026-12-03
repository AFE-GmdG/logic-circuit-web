# Displays & Audio

This chapter covers all output and diagnostic components – from probes and single LEDs to 7-segment displays, LED matrices, GraphicsArray VRAM, sounders, and synthesizers.

## Probe (`probe`)

`circuit-symbol:probe caption="Probe"`

The **Probe** displays **`1..32`-bit** digital values live during simulation and automatically records every signal transition for timing analysis:

- **Display Format:** Choose between **Hexadecimal (`Hex`)**, **Decimal (`Dec`)**, and **Binary (`Bin`)** in the [Properties Dialog](../editor/interface.md#properties-dialog).
- **Oscilloscope & Probe History:** All probes feed the interactive Oscilloscope (`Ctrl + O`); double-clicking a single probe during simulation opens its dedicated signal history.

## Single LEDs (`led`)

Single LEDs visualize a 1-bit signal in four selectable colors (**Red**, **Yellow**, **Green**, **Blue**) across three signal states:

- **High-Z (`Z` / `OFF`):** `circuit-symbol:led color=red state=OFF caption="Red LED (High-Z)"` `circuit-symbol:led color=yellow state=OFF caption="Yellow LED (High-Z)"` `circuit-symbol:led color=green state=OFF caption="Green LED (High-Z)"` `circuit-symbol:led color=blue state=OFF caption="Blue LED (High-Z)"`
- **Off (`0` / `ON0`):** `circuit-symbol:led color=red state=ON0 caption="Red LED (Off)"` `circuit-symbol:led color=yellow state=ON0 caption="Yellow LED (Off)"` `circuit-symbol:led color=green state=ON0 caption="Green LED (Off)"` `circuit-symbol:led color=blue state=ON0 caption="Blue LED (Off)"`
- **On (`1` / `ON1`):** `circuit-symbol:led color=red state=ON1 caption="Red LED (On)"` `circuit-symbol:led color=yellow state=ON1 caption="Yellow LED (On)"` `circuit-symbol:led color=green state=ON1 caption="Green LED (On)"` `circuit-symbol:led color=blue state=ON1 caption="Blue LED (On)"`

## 7-Segment Display (`sevenSegment`)

```circuit-symbol
type: sevenSegment
caption: 7-Segment Display
```

The **7-Segment Display** renders digits and characters using seven segments (`a`–`g`) plus an optional decimal point (`dp`). Display color and configuration can be adjusted in the properties dialog.

## LED Matrix (`ledMatrix`)

```circuit-symbol
type: ledMatrix
rows: 4
columns: 4
caption: 4×4 LED Matrix
```

The **LED Matrix** provides a configurable grid of **`1..10` rows × `1..10` columns** (capped at 10 so that inputs stay below 32 bits even at 3 bits per LED):

- **Modes:** **`Individual`** (dedicated inputs per row/column) or **`Selector`** (addressed selection).
- **Cell Shape & Color:** Round (`round`) or rectangular (`rect`) cells in any of the four display colors.

## GraphicsArray VRAM (`graphicsArray`)

```circuit-symbol
type: graphicsArray
caption: GraphicsArray VRAM
```

The **GraphicsArray** is a memory-backed raster graphics display with built-in video RAM:

- **Resolution & Zoom:** Width `1..640` px (default `160`), height `1..480` px (default `120`), display zoom `1..4`.
- **Color Depth & Bus Width:** Bits per pixel `1, 2, 4`, or `8` and data bus width `1, 2, 4, 8, 16`, or `32` bits.
- **Startup Mode & Memory Inspector:** Initialize with `random`, `zeros`, or `ones`; double-clicking during a running simulation opens the [Live Memory Inspector](../editor/interface.md#memory-inspector).

## Audio: Sounder (`sound`) & Synthesizer (`synthesizer`)

```circuit-symbol
type: sound
caption: Sounder
```
```circuit-symbol
type: synthesizer
caption: Synthesizer
```

- **Sounder (`sound`):** Plays a fixed tone via the Web Audio API whenever its 1-bit input is active. Frequency (`20..20000` Hz, default `440` Hz) and waveform (`sine`, `triangle`, `square`, `sawtooth`) are configurable.
- **Synthesizer (`synthesizer`):** Generates pitched tones and noise effects driven by an 8-bit control/pitch input with selectable waveform and noise modes.
