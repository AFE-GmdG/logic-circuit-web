# Quest: Modulo-3 Counter with Reset

## Challenge

Build a synchronous **Modulo-3 Counter** that cycles **`0 → 1 → 2 → 0`** on **Count** with each rising edge of **CLK**:

- When `Reset = 1`, the counter immediately resets to **`0`**.
- When `Reset = 0`, each rising edge on **CLK** advances the count by one step (`0 → 1 → 2 → 0`).

The two **D Flip-Flops** (with `Q`, `¬Q`, and `Reset`), **CLK**, **Reset**, and the 2-bit output splitter with **Count** are already locked in place.

```circuit-quest
quest: quests/mod3-counter.quest.json
```

> [!TIP]
> You do not need a half adder or feedback to `Reset`! Write down the state transition table `(Q1, Q0) → (D1, D0)`: using the available `¬Q` outputs, the entire next-state logic takes just **1 gate**.
