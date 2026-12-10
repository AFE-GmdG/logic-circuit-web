# Quest: Modulo-3-Zähler mit Reset

## Aufgabenstellung

Baue einen synchronen **Modulo-3-Zähler**, der bei jeder steigenden Taktflanke an **CLK** die Folge **`0 → 1 → 2 → 0`** an **Count** durchläuft:

- Bei `Reset = 1` springt der Zähler sofort auf **`0`**.
- Bei `Reset = 0` zählt jede steigende Flanke an **CLK** genau einen Schritt weiter (`0 → 1 → 2 → 0`).

Die beiden **D-Flip-Flops** (mit `Q`, `¬Q` und `Reset`), **CLK**, **Reset** sowie der 2-Bit-Ausgangssplitter mit **Count** sind bereits fixiert.

```circuit-quest
quest: quests/mod3-counter.quest.json
```

> [!TIP]
> Du brauchst keinen Halbaddierer und kein Feedback auf `Reset`! Stelle die Übergangstabelle `(Q1, Q0) → (D1, D0)` auf: Mit den vorhandenen `¬Q`-Ausgängen lässt sich die gesamte Zähllogik mit nur **1 Gatter** lösen.
