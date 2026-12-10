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

## Power-On State & D Flip-Flop with Reset

Take a close look at the output stage (the third cross-coupled `NAND` pair) right after starting the simulation above: before the first rising clock edge on `CLK`, both inputs of the output latch sit at `1`. In real hardware this settles randomly, and in simulation it depends on evaluation order – so **`Q` may start as either `0` or `1`**.

To guarantee a defined initial state (for counters, edge detectors, or state machines), add an **asynchronous `Reset` input** (`active-high`, independent of the clock):

- A **`NOT` gate** `circuit-symbol:not caption="NOT"` inverts `Reset` into `nReset`.
- Feed `nReset` into a **third input on the lower output `NAND`** (`nQ`): whenever `Reset = 1` (`nReset = 0`), **`nQ` is forced to `1`**, which immediately drives the upper output `NAND` to **`Q = 0`**.
- Gate **`CLK` through an `AND` gate** `circuit-symbol:and caption="AND"` with `nReset` (`CLK_eff = CLK AND nReset`) so an active `Reset` suppresses any clock edge.

| `Reset` | `CLK` | `D` | `Q` | `nQ` | Behavior |
| :---: | :---: | :---: | :---: | :---: | :--- |
| `1` | *any* | *any* | `0` | `1` | **Asynchronous Reset** (`CLK` suppressed) |
| `0` | `↑` | `0` | `0` | `1` | **Capture `0`** on rising edge |
| `0` | `↑` | `1` | `1` | `0` | **Capture `1`** on rising edge |
| `0` | `0` / `1` | *any* | *unchanged* | *unchanged* | **Hold** |

```circuit-sandbox
src: lcweb/tutorials/d-flip-flop-reset.lcweb
height: 380
autoStart: true
palette: switch, button, nand, not, and, probe
caption: D Flip-Flop with asynchronous Reset – assert Reset=1 to force Q to 0 regardless of CLK
```

### Automatic Power-On Reset (POR)

In larger circuits (such as counters or a CPU), you don't want to press `Reset` manually every time you start the simulation. A simple **Sensor** `circuit-symbol:sensor caption="Sensor"` in **sequence mode** solves this cleanly:

- Configure the sensor with the sequence `0:1 2:0` (outputs `1` starting at tick `0`, then drops permanently to `0` at tick `2`).
- Combine the sensor output with your manual `Reset` button using an **`OR` gate** `circuit-symbol:or caption="OR"`.

> [!TIP]
> Every flip-flop receives a clean automatic reset pulse on startup, while the manual Reset button remains fully functional at any time.

## 4-Bit Binary Counter (from `HA` & `DFF`)

This design combines the building blocks from previous chapters into a **synchronous 4-bit binary counter** built from **4× `Half Adder` (`HA`)**, **4× `D-Flip-Flop` with Reset (`DFF`)**, and a **Power-On-Reset (`POR`) sensor**:

- The **Clock** `circuit-symbol:clock caption="Clock"` drives all four `DFF` clock inputs (`>`) **simultaneously (synchronously)**; the **`POR` sensor** `circuit-symbol:sensor caption="POR"` (`0:1 2:0`) clears all four `DFF`s via `R` on startup, and the **constant `1`** `circuit-symbol:constant value=1 caption="Constant 1"` feeds the `B` input of the first `HA`.
- Each `HA` adds the current `Q` output of its paired `DFF` (`A` input) with its incoming `B` input. Its **`Sum` output** feeds back into the **`D` input of that same `DFF`**, while its carry **`C`** drives the `B` input of the next `HA` – ensuring the next count value is stable at all `D` inputs before every rising clock edge.
- Four green LEDs (`2^3`, `2^2`, `2^1`, `2^0` from left to right) count in binary from `0000` (`0`) to `1111` (`15`) before wrapping back to `0000`.

> **Tip:** Use the **circuit dropdown in the top-left** (or double-click any `HA` or `DFF`) to inspect the embedded subcircuits directly. Use **Pause** and **Step (`F10`)** to observe each increment step by step.

```circuit-sandbox
src: lcweb/tutorials/4-bit-counter.lcweb
height: 380
autoStart: true
palette: clock, constant, led-green, probe
caption: Synchronous 4-Bit Binary Counter built from 4× Half Adder, 4× D Flip-Flop with Reset, and POR (2^3 down to 2^0)
```

> [!TIP]
> **Try it yourself:** Put flip-flops and counters into practice in the [Rising Edge Detector](../quests/rising-edge-detector.md) and [Modulo-3 Counter with Reset](../quests/mod3-counter.md) quests, or browse the [Quest Overview](../quests/overview.md).
