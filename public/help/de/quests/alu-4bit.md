# Quest: 4-Bit-ALU (ADD / XOR)

## Aufgabenstellung

Baue aus dem vorbereiteten Halbaddierer (**HA**) und den drei Volladdierern (**FA**) eine umschaltbare **4-Bit-ALU**, die über den Schalter **Op** zwischen zwei Operationen wählt:

- **`Op = 0` (ADD):** Berechnet die 4-Bit-Summe `Result = A + B` inklusive Übertrag **Cout**.
- **`Op = 1` (XOR):** Berechnet das bitweise exklusive ODER `Result = A XOR B`.

Die Eingangs-Splitter für **A** und **B**, der Ausgangs-Splitter für **Value** sowie die vier Addierstufen sind bereits fixiert; die vorbereiteten Leitungsstummel markieren die 4 Bit-Positionen (oben Bit 0 bis unten Bit 3).

```circuit-quest
quest: quests/alu-4bit.quest.json
```

> [!TIP]
> Nutze den **Fokus-Modus** für den vollen Bildschirm. Du brauchst **keine** getrennten XOR-Gatter und keinen 4-Bit-Multiplexer: Überlege, was ein Volladdierer bei `Cin = 0` berechnet!
