# Quest: Rising Edge Detector

## Challenge

A **rising edge detector** detects the moment input **In** transitions from `0` to `1` and drives **Pulse** high until the next rising clock edge on **Clk** latches the new state:

- In the idle state (`In = 0`), `Pulse = 0`.
- As soon as **In** changes to `1`, **`Pulse = 1`**.
- After the next rising clock edge on **Clk**, **Pulse** returns to **`0`** even while **In** stays `1`.

The prepared **D Flip-Flop** including its Power-On-Reset (`POR`) is already locked in place.

```circuit-quest
quest: quests/rising-edge-detector.quest.json
```

> [!TIP]
> In addition to `Q`, the D Flip-Flop exposes the inverted output `¬Q`. That lets you solve this quest with just **1 gate**!
