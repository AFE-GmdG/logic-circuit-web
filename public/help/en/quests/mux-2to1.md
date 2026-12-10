# Quest: 2-to-1 Multiplexer

## Challenge

A **multiplexer (MUX)** selects between multiple inputs. Route either **A** or **B** to the output **Y** using the selector **Sel**:

- When `Sel = 0`, output **Y** must follow **A**.
- When `Sel = 1`, output **Y** must follow **B**.

```circuit-quest
quest: quests/mux-2to1.quest.json
```

> [!TIP]
> Multiplexers are the digital switches of hardware design — you will reuse this exact pattern later in the 4-bit ALU.
