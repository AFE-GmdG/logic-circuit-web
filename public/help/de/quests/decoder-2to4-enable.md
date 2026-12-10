# Quest: 2-zu-4-Decoder mit Enable

## Aufgabenstellung

Ein **2-zu-4-Decoder** wandelt eine 2-Bit-Adresse **(A1, A0)** in ein One-Hot-Signal auf vier Ausgängen **Y0** bis **Y3** um – vorausgesetzt, der Freigabeeingang **En** ist aktiv:

- Bei `En = 0` bleiben **alle** vier Ausgänge `Y0..Y3` auf `0`.
- Bei `En = 1` wird genau der Ausgang `1`, der dem Binärwert `(A1, A0)` entspricht (`00 → Y0`, `01 → Y1`, `10 → Y2`, `11 → Y3`).

```circuit-quest
quest: quests/decoder-2to4-enable.quest.json
```

> [!TIP]
> Im Eigenschaften-Dialog eines AND-Gatters (Doppelklick) kannst du die Anzahl der Eingänge auf **3** erhöhen – so erreichst du das Par-Limit von **6 Gattern**.
