# Combinational Basics

This progressive learning path guides you through interactive mini-circuits from a simple switched LED to binary adders and a 2-to-4 decoder. Every circuit can be tested live right here or opened in the full editor via the *Open in Editor* button.

## LED Switch

The simplest circuit connects a **switch** `circuit-symbol:switch caption="Switch A"` directly to a **green LED** `circuit-symbol:led color=green state=ON1 caption="Green LED"`. When the switch is on (`1`), the LED lights up; when off (`0`), it stays dark.

```circuit-sandbox
src: lcweb/tutorials/led-switch.lcweb
height: 220
autoStart: true
palette: switch, led-green, not
caption: LED Switch – click switch A to toggle the green LED on and off
```

> **Try it yourself:** Stop the simulation briefly, delete the direct wire, and drag a **`NOT` gate** `circuit-symbol:not caption="NOT"` from the mini-palette between switch `A` and the green LED. Restart the simulation and observe how the output behavior inverts!

## Half Adder

A **Half Adder** adds two 1-bit inputs (`A` and `B`) into a sum (**`Sum`**) and a carry (**`Carry`**):

- An **`XOR` gate** `circuit-symbol:xor caption="XOR"` outputs `Sum = 1` when exactly one input is `1`.
- An **`AND` gate** `circuit-symbol:and caption="AND"` outputs `Carry = 1` when both inputs are `1` (`1 + 1 = 10₂`).

| `A` | `B` | `Sum` | `Carry` |
| :---: | :---: | :---: | :---: |
| `0` | `0` | `0` | `0` |
| `0` | `1` | `1` | `0` |
| `1` | `0` | `1` | `0` |
| `1` | `1` | `0` | `1` |

```circuit-sandbox
src: lcweb/tutorials/half-adder.lcweb
height: 280
autoStart: true
palette: switch, xor, and, probe
caption: Half Adder – watch the Sum and Carry probes while toggling A and B
```

## 1-Bit Full Adder

To add multi-bit binary numbers, each stage must also accept an incoming carry (**`C In`**). The **1-Bit Full Adder** combines two half-adder stages with an **`OR` gate** `circuit-symbol:or caption="OR"` for the outgoing carry:

- The first `XOR` computes the partial sum `A ⊕ B`, and the second `XOR` adds `C In` to produce **`Sum`**.
- An outgoing **`Carry`** is produced whenever `A ∧ B` is `1` **or** the partial sum together with `C In` generates a carry.

| `A` | `B` | `C In` | `Sum` | `Carry` |
| :---: | :---: | :---: | :---: | :---: |
| `0` | `0` | `0` | `0` | `0` |
| `1` | `0` | `0` | `1` | `0` |
| `1` | `1` | `0` | `0` | `1` |
| `1` | `1` | `1` | `1` | `1` |

```circuit-sandbox
src: lcweb/tutorials/full-adder.lcweb
height: 320
autoStart: true
palette: switch, xor, and, or, probe
caption: 1-Bit Full Adder – test all combinations of A, B, and C In
```

## 2-to-4 Decoder (without & with Enable)

A **2-to-4 Decoder** translates a 2-bit binary address (`A0`, `A1`) into **one** active output line out of four. In the sandbox below, both variants are placed side by side:

- **Left (without Enable):** Two `NOT` gates and four `AND` gates activate exactly one of the four red LEDs depending on `A0` and `A1` (`00` → top, `11` → bottom).
- **Right (with Enable):** Each `AND` gate includes an additional **`Enable`** input. Whenever `Enable = 0`, all four outputs stay disabled (`0`) – a key building block for chip-select and address decoding.

```circuit-sandbox
src: lcweb/tutorials/decoder-2to4.lcweb
height: 400
autoStart: true
palette: switch, not, and, led-red
caption: 2-to-4 Decoder – left without Enable, right with switchable Enable input
```

## Next Steps

- In the next chapter, [Modular Subcircuits](./subcircuits.md), you will encapsulate half and full adders into reusable blocks and combine them into a 2-bit adder.
- **Try it yourself:** Build these circuits from scratch in the interactive quests [Half Adder](../quests/half-adder.md), [Full Adder](../quests/full-adder.md), and [2-to-4 Decoder with Enable](../quests/decoder-2to4-enable.md).
