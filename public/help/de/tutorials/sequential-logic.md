# Sequenzielle Logik & Zähler

Im Gegensatz zu rein kombinatorischen Schaltungen hängt der Ausgang einer **sequenziellen Schaltung** nicht nur von den aktuellen Eingängen ab, sondern auch vom gespeicherten Zustand. Durch Rückkopplung und Taktsteuerung entstehen Speicherzellen, Flip-Flops und Zähler.

## RS-Latch (NOR-basiert)

Ein **RS-Latch** speichert ein einzelnes Bit (`Q` und sein invertiertes Gegenstück `¬Q`) über zwei kreuzgekoppelte **`NOR`-Gatter** `circuit-symbol:nor caption="NOR"`:

- Ein kurzer Impuls auf **`Set`** setzt den Ausgang dauerhaft auf `Q = 1` – der Zustand bleibt erhalten, sobald der Taster wieder losgelassen wird.
- Ein Impuls auf **`Reset`** setzt den Speicher zurück (`Q = 0`, `¬Q = 1`).
- Sind sowohl `Reset` als auch `Set` gleichzeitig `0`, **hält** das Latch seinen letzten Zustand. *(Hinweis: `Reset = 1` und `Set = 1` gleichzeitig ist ein verbotener Zustand, da beide Ausgänge `0` werden.)*

| `Reset` | `Set` | `Q` | `¬Q` | Verhalten |
| :---: | :---: | :---: | :---: | :--- |
| `0` | `0` | *unverändert* | *unverändert* | **Halten** (Speicherzustand) |
| `0` | `1` | `1` | `0` | **Setzen** |
| `1` | `0` | `0` | `1` | **Rücksetzen** |
| `1` | `1` | `0` | `0` | *Ungültig / vermeiden* |

```circuit-sandbox
src: lcweb/tutorials/rs-latch.lcweb
height: 280
autoStart: true
palette: button, nor, probe
caption: RS-Latch – betätige die Taster Set und Reset und beobachte, wie Q den Zustand speichert
```

## Flankengesteuertes D-Flip-Flop

Um ungültige `Reset = Set = 1`-Zustände auszuschließen und Änderungen exakt zu einem Taktzeitpunkt zu übernehmen, nutzt man ein **flankengesteuertes D-Flip-Flop** (hier in klassischer 6-`NAND`-Topologie):

- Der Schalter **`D`** legt das gewünschte Datenbit (`0` oder `1`) bereit, ohne `Q` sofort zu verändern.
- Erst bei einer **steigenden Taktflanke** (Drücken des **`CLK`**-Tasters) wird der Wert von `D` in den Ausgang **`Q`** (und invertiert nach **`nQ`**) übernommen.

```circuit-sandbox
src: lcweb/tutorials/d-flip-flop.lcweb
height: 360
autoStart: true
palette: switch, button, nand, probe
caption: D-Flip-Flop – wähle D mit dem Schalter und übernimm den Wert per steigender Flanke an CLK
```

## 4-Bit-Binärzähler (aus `HA` & `DFF`)

Dieses Projekt verbindet die Bausteine aus den vorherigen Kapiteln zu einem **4-Bit-Binärzähler** aus **4× `Half Adder` (`HA`)** und **4× `D-Flip-Flop` (`DFF`)**:

- Der **Taktgeber** `circuit-symbol:clock caption="Taktgeber"` taktet die erste `DFF`-Stufe (`2^0`); die **Konstante `1`** `circuit-symbol:constant value=1 caption="Konstante 1"` liegt am `B`-Eingang des ersten `HA` an.
- Jeder `HA` addiert den aktuellen Ausgang `Q` seines zugehörigen `DFF` (`A`-Eingang) mit dem eingehenden Signal am `B`-Eingang. Der **`Sum`-Ausgang** geht sowohl zurück an den **`D`-Eingang desselben `DFF`** als auch an den **Takteingang (`>`) des nachfolgenden `DFF`**; der Übertrag **`C`** speist den `B`-Eingang des nächsten `HA`.
- Die vier grünen LEDs (`2^3`, `2^2`, `2^1`, `2^0` von links nach rechts) zählen binär von `0000` (`0`) bis `1111` (`15`) und springen danach wieder auf `0000`.

> **Tipp:** Über das **Schaltungs-Dropdown oben links** (oder per Doppelklick auf `HA` bzw. `DFF`) kannst du direkt in die eingebetteten Subschaltungen wechseln. Mit **Pause** und **Schritt (`F10`)** verfolgst du jeden Zählschritt in Ruhe.

```circuit-sandbox
src: lcweb/tutorials/4-bit-counter.lcweb
height: 380
autoStart: true
palette: clock, constant, led-green, probe
caption: 4-Bit-Binärzähler aus 4× Half Adder und 4× D-Flip-Flop (2^3 bis 2^0)
```
