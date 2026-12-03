# Logikgatter, Tri-State & Busse

Dieses Kapitel dokumentiert sämtliche kombinatorischen Grundgatter, Tri-State-Treiber für gemeinsame Busse sowie den Multi-Bit-Bus-Splitter.

## Logikgatter (`NOT`, `AND`, `NAND`, `OR`, `NOR`, `XOR`, `XNOR`)

Alle Primitiv-Gatter werden mit authentischen ANSI-Symbolen dargestellt und unterstützen im Eigenschaften-Dialog eine variable Eingangsanzahl (**`2..8` Eingänge**, ausgenommen `NOT` mit fest 1 Eingang) sowie Bitbreiten von `1..32` Bit.

| Gatter | Symbol | Logische Funktion |
| :--- | :---: | :--- |
| **`NOT`** (Inverter) | `circuit-symbol:not caption="NOT"` | Invertiert das Eingangssignal (`0` → `1`, `1` → `0`). |
| **`AND`** (Und) | `circuit-symbol:and caption="AND"` | Ausgang ist `1`, wenn **alle** Eingänge `1` sind. |
| **`NAND`** (Nicht-Und) | `circuit-symbol:nand caption="NAND"` | Invertiertes `AND`; Ausgang ist `0`, wenn alle Eingänge `1` sind. |
| **`OR`** (Oder) | `circuit-symbol:or caption="OR"` | Ausgang ist `1`, wenn **mindestens ein** Eingang `1` ist. |
| **`NOR`** (Nicht-Oder) | `circuit-symbol:nor caption="NOR"` | Invertiertes `OR`; Ausgang ist `1`, wenn alle Eingänge `0` sind. |
| **`XOR`** (Exklusiv-Oder) | `circuit-symbol:xor caption="XOR"` | Ausgang ist `1`, wenn eine **ungerade Anzahl** der Eingänge `1` ist. |
| **`XNOR`** (Äquivalenz) | `circuit-symbol:xnor caption="XNOR"` | Invertiertes `XOR`; Ausgang ist `1` bei **gerader Anzahl** aktiver Eingänge (bei 2 Eingängen: Gleichheit). |

### Variable Eingangsanzahl (`2..8` Eingänge)

Gatter wie `AND`, `NAND`, `OR`, `NOR`, `XOR` und `XNOR` passen ihre Symbolhöhe automatisch an die eingestellte Eingangsanzahl an – hier am Beispiel eines 4-fach-`AND`-Gatters:

```circuit-symbol
type: and
inputs: 4
caption: AND-Gatter mit 4 Eingängen
```

## Tri-State-Treiber & Busgruppen (`triState1`, `triState2`)

`circuit-symbol:triState1 caption="TriState1 (Steuer-Pin oben)"` `circuit-symbol:triState2 caption="TriState2 (Steuer-Pin unten)"`

Ein **Tri-State-Treiber** besitzt neben dem Dateneingang einen **Enable-Steuereingang**:

- **Enable = `1`:** Der Treiber gibt den Datenwert (`0` oder `1`) aktiv auf den Ausgang.
- **Enable = `0`:** Der Ausgang geht in den hochohmigen Zustand **High-Z (`Z` / `OFF`)** über und trennt sich elektrisch von der Leitung.

**Tri-State-Busgruppen:** Wenn mehrere Bausteine (z. B. Register, Speicher oder Subschaltungen) über Tri-State-Treiber auf denselben gemeinsamen Datenbus schreiben, entsteht eine **Tri-State-Busgruppe**. Solange maximal ein Treiber aktiv ist, liegt ein eindeutiger Buswert an; treiben zwei Ausgänge gleichzeitig gegensätzliche Pegel (`0` vs. `1`), meldet die Simulation eine Kollision (Jam/Konflikt). Die beiden Varianten `triState1` und `triState2` unterscheiden sich nur in der Lage des Enable-Pins (oben bzw. unten).

## Bus-Splitter (`splitter`)

`circuit-symbol:splitter bitWidth=4 pinCount=4 caption="4-Bit-Bus-Splitter"`

Der **Bus-Splitter** bündelt mehrere Einzelleitungen zu einem Multi-Bit-Bus (`2..32` Bit) oder teilt einen breiten Bus wieder in einzelne Bits bzw. Teil-Bitbreiten auf.

- **Bit-Reihenfolge & Bereiche:** Im [Eigenschaften-Dialog](../editor/interface.md#properties-dialog) definierst du die Gesamtbitbreite, die Anzahl der Teilpins sowie die Richtung (LSB- oder MSB-Reihenfolge).
- **CleanUp-Erkennung:** Ungenutzte oder nur teilweise verdrahtete Bus-Bits werden durch die [CleanUp-Visualisierung](../editor/interface.md) direkt abgeblendet hervorgehoben.
