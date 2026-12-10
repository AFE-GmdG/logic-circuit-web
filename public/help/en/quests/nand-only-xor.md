# Quest: NAND-Only Challenge (XOR)

## Challenge

The NAND gate is functionally complete: any digital circuit can be built using NAND gates alone.

Build an **XOR gate** (`Y = A XOR B`) using **only NAND gates** — all other gate types are disallowed in this challenge.

```circuit-quest
quest: quests/nand-only-xor.quest.json
```

> [!TIP]
> The optimal solution needs only **4 NAND gates** (Par ≤ 4). Look for a shared intermediate signal reused by both branches.
