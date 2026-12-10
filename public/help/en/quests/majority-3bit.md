# Quest: 3-Bit Majority Vote

## Challenge

In safety-critical systems, three redundant sensors **A**, **B**, and **C** often decide together (2-out-of-3 voting).

The output **Out** must become `1` whenever **at least two** of the three inputs are `1`.

```circuit-quest
quest: quests/majority-3bit.quest.json
```

> [!TIP]
> Compare the truth table to the **Carry** output of the Full Adder — notice the exact match?
