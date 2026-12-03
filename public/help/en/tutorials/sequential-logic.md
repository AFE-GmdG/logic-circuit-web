# Sequential Logic & Counters

Unlike purely combinational circuits, the output of a **sequential circuit** depends not only on its current inputs, but also on its stored state. Feedback loops and clock edges enable memory cells, flip-flops, and counters.

## RS Latch (NOR-Based)

An **RS Latch** stores a single bit (`Q` and its complement `¬Q`) using two cross-coupled **`NOR` gates** `circuit-symbol:nor caption="NOR"`:

- Pressing **`Set`** stores `Q = 1` – the state remains latched even after you release the button.
- Pressing **`Reset`** clears the latch back to `Q = 0`, `¬Q = 1`.
- When both `Reset` and `Set` are `0`, the latch **holds** its previous value. *(Note: `Reset = 1` and `Set = 1` at the same time is an invalid state because both outputs drop to `0`.)*

| `Reset` | `Set` | `Q` | `¬Q` | Behavior |
| :---: | :---: | :---: | :---: | :--- |
| `0` | `0` | *unchanged* | *unchanged* | **Hold** (stored state) |
| `0` | `1` | `1` | `0` | **Set** |
| `1` | `0` | `0` | `1` | **Reset** |
| `1` | `1` | `0` | `0` | *Invalid / avoid* |

```circuit-sandbox
src: lcweb/tutorials/rs-latch.lcweb
height: 280
autoStart: true
palette: button, nor, probe
caption: RS Latch – press Set and Reset to see Q hold its stored state
```

## Edge-Triggered D Flip-Flop

To prevent invalid `Reset = Set = 1` conditions and synchronize state updates to a clock edge, digital designs use an **edge-triggered D Flip-Flop** (built here in classic 6-`NAND` topology):

- Toggle switch **`D`** prepares the next data bit (`0` or `1`) without immediately changing `Q`.
- Only on a **rising clock edge** (pressing the **`CLK`** button) is `D` captured into **`Q`** (and inverted into **`nQ`**).

```circuit-sandbox
src: lcweb/tutorials/d-flip-flop.lcweb
height: 360
autoStart: true
palette: switch, button, nand, probe
caption: D Flip-Flop – set D with the switch and capture it on the rising edge of CLK
```

## 4-Bit Binary Counter (from `HA` & `DFF`)

This design combines the building blocks from previous chapters into a **4-bit binary counter** built from **4× `Half Adder` (`HA`)** and **4× `D-Flip-Flop` (`DFF`)**:

- The **Clock** `circuit-symbol:clock caption="Clock"` drives the first `DFF` stage (`2^0`), while a **constant `1`** `circuit-symbol:constant value=1 caption="Constant 1"` feeds the `B` input of the first `HA`.
- Each `HA` adds the current `Q` output of its paired `DFF` (`A` input) with its incoming `B` input. Its **`Sum` output** feeds both the **`D` input of that same `DFF`** and the **clock input (`>`) of the next `DFF`**, while its carry **`C`** drives the `B` input of the next `HA`.
- Four green LEDs (`2^3`, `2^2`, `2^1`, `2^0` from left to right) count in binary from `0000` (`0`) to `1111` (`15`) before wrapping back to `0000`.

> **Tip:** Use the **circuit dropdown in the top-left** (or double-click any `HA` or `DFF`) to inspect the embedded subcircuits directly. Use **Pause** and **Step (`F10`)** to observe each increment step by step.

```circuit-sandbox
src: lcweb/tutorials/4-bit-counter.lcweb
height: 380
autoStart: true
palette: clock, constant, led-green, probe
caption: 4-Bit Binary Counter built from 4× Half Adder and 4× D Flip-Flop (2^3 down to 2^0)
```
