# Quest: 4-Bit ALU (ADD / XOR)

## Challenge

Use the prepared Half Adder (**HA**) and three Full Adders (**FA**) to build a switchable **4-Bit ALU** controlled by **Op**:

- **`Op = 0` (ADD):** Computes the 4-bit sum `Result = A + B` including carry-out **Cout**.
- **`Op = 1` (XOR):** Computes bitwise exclusive OR `Result = A XOR B`.

The input splitters for **A** and **B**, the output splitter for **Value**, and the four adder stages are already locked in place; the prepared wire stubs mark the 4 bit positions (bit 0 at the top down to bit 3 at the bottom).

```circuit-quest
quest: quests/alu-4bit.quest.json
```

> [!TIP]
> Use **Focus Mode** for full-screen workspace. You do **not** need separate XOR gates or a 4-bit multiplexer: think about what a full adder computes when `Cin = 0`!
