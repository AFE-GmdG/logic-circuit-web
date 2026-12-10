# Quest: Halbaddierer

## Aufgabenstellung

Baue einen **Halbaddierer**, der zwei 1-Bit-Zahlen **A** und **B** addiert:

- **Sum** liefert die Einerstelle der Binärsumme (`0 + 0 = 0`, `0 + 1 = 1`, `1 + 0 = 1`, `1 + 1 = 0`).
- **Carry** liefert den Übertrag (`1` nur bei `1 + 1`).

```circuit-quest
quest: quests/half-adder.quest.json
```

> [!TIP]
> Mit nur **2 Gattern** erreichst du bereits das Par-Limit.
