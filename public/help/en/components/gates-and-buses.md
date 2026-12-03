# Logic Gates, Tri-State & Buses

This chapter documents all combinational primitive gates, tri-state drivers for shared buses, and the multi-bit bus splitter.

## Logic Gates (`NOT`, `AND`, `NAND`, `OR`, `NOR`, `XOR`, `XNOR`)

All primitive gates use authentic ANSI symbols and support a configurable number of inputs (**`2..8` inputs**, except `NOT` which always has 1 input) as well as bit widths from `1..32` bits.

| Gate | Symbol | Logic Function |
| :--- | :---: | :--- |
| **`NOT`** (Inverter) | `circuit-symbol:not caption="NOT"` | Inverts the input signal (`0` → `1`, `1` → `0`). |
| **`AND`** | `circuit-symbol:and caption="AND"` | Output is `1` when **all** inputs are `1`. |
| **`NAND`** | `circuit-symbol:nand caption="NAND"` | Inverted `AND`; output is `0` when all inputs are `1`. |
| **`OR`** | `circuit-symbol:or caption="OR"` | Output is `1` when **at least one** input is `1`. |
| **`NOR`** | `circuit-symbol:nor caption="NOR"` | Inverted `OR`; output is `1` when all inputs are `0`. |
| **`XOR`** (Exclusive OR) | `circuit-symbol:xor caption="XOR"` | Output is `1` when an **odd number** of inputs are `1`. |
| **`XNOR`** (Equivalence) | `circuit-symbol:xnor caption="XNOR"` | Inverted `XOR`; output is `1` for an **even number** of active inputs (equality for 2 inputs). |

### Variable Input Count (`2..8` Inputs)

Gates such as `AND`, `NAND`, `OR`, `NOR`, `XOR`, and `XNOR` automatically resize their symbol height to match the configured input count – shown here for a 4-input `AND` gate:

```circuit-symbol
type: and
inputs: 4
caption: 4-input AND gate
```

## Tri-State Drivers & Bus Groups (`triState1`, `triState2`)

`circuit-symbol:triState1 caption="TriState1 (enable pin top)"` `circuit-symbol:triState2 caption="TriState2 (enable pin bottom)"`

In addition to its data input, a **Tri-State Driver** has an **Enable** control pin:

- **Enable = `1`:** The driver actively drives the data value (`0` or `1`) onto the output.
- **Enable = `0`:** The output enters the high-impedance **High-Z (`Z` / `OFF`)** state, effectively disconnecting itself from the wire.

**Tri-State Bus Groups:** When multiple components (such as registers, memory blocks, or subcircuits) write to the same shared data bus through tri-state drivers, they form a **tri-state bus group**. As long as at most one driver is enabled at a time, the bus carries a clean value; if two active drivers output conflicting levels (`0` vs. `1`), the simulation reports a bus contention (jam). The two variants `triState1` and `triState2` differ only in the position of the enable pin (top vs. bottom).

## Bus Splitter (`splitter`)

`circuit-symbol:splitter bitWidth=4 pinCount=4 caption="4-bit bus splitter"`

The **Bus Splitter** bundles individual wires into a multi-bit bus (`2..32` bits) or splits a wide bus back into individual bits or sub-ranges.

- **Bit Order & Ranges:** In the [Properties Dialog](../editor/interface.md#properties-dialog), configure the total bit width, number of split pins, and bit ordering (LSB or MSB first).
- **CleanUp Detection:** Unused or partially wired bus bits are automatically dimmed by [CleanUp Visualization](../editor/interface.md).
