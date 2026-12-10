# Quest: Flankendetektor (Rising Edge)

## Aufgabenstellung

Ein **Flankendetektor** erkennt den Moment, in dem das Eingangssignal **In** von `0` auf `1` wechselt, und meldet dies an **Pulse** – bis die nächste steigende Taktflanke an **Clk** den neuen Zustand übernimmt:

- Im Ruhezustand (`In = 0`) ist `Pulse = 0`.
- Sobald **In** auf `1` wechselt, wird **`Pulse = 1`**.
- Nach der nächsten steigenden Taktflanke an **Clk** fällt **Pulse** wieder auf **`0`**, auch wenn **In** weiterhin `1` bleibt.

Das vorbereitete **D-Flip-Flop** samt Power-On-Reset (`POR`) ist bereits fixiert.

```circuit-quest
quest: quests/rising-edge-detector.quest.json
```

> [!TIP]
> Das D-Flip-Flop stellt neben `Q` auch den invertierten Ausgang `¬Q` bereit. Damit lässt sich die Aufgabe mit nur **1 Gatter** lösen!
