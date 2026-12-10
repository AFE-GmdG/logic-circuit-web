# Quest: 2-Bit-Vergleicher (A == B)

## Aufgabenstellung

Vergleiche die beiden 2-Bit-Zahlen **(A1, A0)** und **(B1, B0)** miteinander.

Der Ausgang **Eq** soll genau dann `1` werden, wenn beide Zahlen **bitweise identisch** sind (`A1 == B1` und `A0 == B0`).

```circuit-quest
quest: quests/comparator-2bit.quest.json
```

> [!TIP]
> Die oberen Schalter (**B1**, **B0**) und die unteren Schalter (**A1**, **A0**) zeigen mit ihren Anschlüssen direkt zueinander – so lassen sich die beiden Bit-Paare besonders übersichtlich vergleichen.
