# Modular Subcircuits

As designs grow larger, encapsulating logic into reusable **subcircuits** keeps schematics clean and maintainable. Any circuit in your project – or a building block from the circuit library – can be embedded into a parent circuit just like a primitive gate.

## Defining Interfaces with Input and Output Pins

To use a circuit as a subcircuit, it needs external interface pins:

- **Input Pin** `circuit-symbol:pinIn caption="Input Pin"` and **Output Pin** `circuit-symbol:pinOut caption="Output Pin"` define the external ports of the subcircuit.
- In the [Properties Dialog](../editor/interface.md#properties-dialog) (`F2`), configure each pin's `Notation`, bit width (`1..32` bits), and target side (`left`, `top`, `right`, `bottom`).

## `Display-Shape`, `Display-Margins` & Pin Order

Double-click the **active circuit name above the canvas** (or choose *Circuit → Circuit Properties...*) to customize how the circuit appears when embedded as a block:

- **Symbol Shape (`Display-Shape`):** Choose between `Rectangular`, `Display` (for circuits with embedded indicators), `MUX`, `DEMUX`, `ALU` (used in the example below for `Half Adder` and `Full Adder`), and `Flip-Flop`.
- **`Display-Margins`:** Controls inner padding around visible display components when using the `Display` shape.
- **Pin Order:** Arrange input and output pins per side so parent-circuit wires connect cleanly without unnecessary crossings.

## Hands-On Example: 2-Bit Adder from `Half Adder` & `Full Adder`

This example combines a **Half Adder** and a **Full Adder** (both styled with the `ALU` shape) into a **2-Bit Adder**:

- Bit 0 (`A0`, `B0`) is added by the `Half Adder`; its carry `C` feeds `Cin` of the `Full Adder` for bit 1 (`A1`, `B1`).
- The two red LEDs show the 2-bit sum, and the yellow LED shows the final carry-out. Click *Open in Editor* to inspect and navigate between all subcircuits in the full editor.

```circuit-sandbox
src: lcweb/tutorials/subcircuit-adder.lcweb
height: 360
autoStart: true
palette: switch, led-red, led-yellow, pinIn, pinOut
caption: 2-Bit Adder built from Half Adder and Full Adder subcircuits
```

### Inside the `Full Adder` Subcircuit

Here is the internal schematic of the embedded `Full Adder` with its five interface pins (`A`, `B`, `Cin` on the left; `S`, `Cout` on the right):

```circuit-sandbox
src: lcweb/tutorials/subcircuit-adder.lcweb
circuit: Full Adder
height: 280
autoStart: false
palette: pinIn, pinOut, xor, and, or
caption: Internal view of the "Full Adder" subcircuit and its interface pins
```

## Next Steps

- In the next chapter, [Sequential Logic & Counters](./sequential-logic.md), you will combine `Half Adder` and `D Flip-Flop` subcircuits into a 4-bit binary counter.
- **Try it yourself:** Put modular subcircuits to work in the master quest [4-Bit ALU (ADD / XOR)](../quests/alu-4bit.md).
