# Quest: NAND-Only-Challenge (XOR)

## Aufgabenstellung

Das NAND-Gatter ist funktional vollständig: Jede beliebige digitale Schaltung lässt sich allein aus NAND-Gattern aufbauen.

Baue ein **XOR-Gatter** (`Y = A XOR B`) **ausschließlich** aus **NAND-Gattern** – alle anderen Gattertypen sind in dieser Challenge gesperrt.

```circuit-quest
quest: quests/nand-only-xor.quest.json
```

> [!TIP]
> Die optimale Lösung benötigt nur **4 NAND-Gatter** (Par ≤ 4). Suche nach einem gemeinsamen Teilausdruck für beide Zweige.
