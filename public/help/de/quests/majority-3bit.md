# Quest: Mehrheitsentscheid (3-Bit Majority)

## Aufgabenstellung

In sicherheitskritischen Systemen entscheiden oft drei Sensoren **A**, **B** und **C** gemeinsam (2-aus-3-Votum).

Der Ausgang **Out** soll genau dann `1` werden, wenn **mindestens zwei** der drei Eingänge `1` sind.

```circuit-quest
quest: quests/majority-3bit.quest.json
```

> [!TIP]
> Vergleiche die Wahrheitstabelle einmal mit dem **Carry**-Ausgang des Volladdierers – erkennst du die Gemeinsamkeit?
