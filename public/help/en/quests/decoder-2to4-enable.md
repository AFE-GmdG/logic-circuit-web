# Quest: 2-to-4 Decoder with Enable

## Challenge

A **2-to-4 decoder** converts a 2-bit address **(A1, A0)** into a one-hot signal across four outputs **Y0** through **Y3**, provided the enable input **En** is active:

- When `En = 0`, **all** four outputs `Y0..Y3` stay `0`.
- When `En = 1`, only the output matching `(A1, A0)` becomes `1` (`00 → Y0`, `01 → Y1`, `10 → Y2`, `11 → Y3`).

```circuit-quest
quest: quests/decoder-2to4-enable.quest.json
```

> [!TIP]
> Double-click an AND gate to increase its input count to **3** in the properties dialog — that lets you hit the **6-gate** par limit.
