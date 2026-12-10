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

## Einschaltzustand & D-Flip-Flop mit Reset

Schau dir beim Start der obigen Schaltung die beiden Ausgangsgatter (das dritte `NAND`-Kreuz) genau an: Solange noch keine Taktflanke an `CLK` stattgefunden hat, sind beide Eingänge des Ausgangs-Latches `1`. Welcher Zweig sich zuerst stabilisiert, hängt bei realen ICs vom Zufall und in der Simulation von der Auswertungsreihenfolge ab – **`Q` kann beim Einschalten also sowohl `0` als auch `1` sein**.

Für reproduzierbare Schaltungen (etwa Zähler oder Automaten) braucht das Flip-Flop daher einen **asynchronen `Reset`-Eingang** (`active-high`, unabhängig vom Takt):

- Ein **`NOT`-Gatter** `circuit-symbol:not caption="NOT"` invertiert `Reset` zu `nReset`.
- Dieses `nReset`-Signal geht auf einen **dritten Eingang am unteren Ausgangs-`NAND`** (`nQ`): Bei `Reset = 1` (`nReset = 0`) wird **`nQ` sofort auf `1`** gezwungen – und über die Rückkopplung kippt das obere Ausgangs-`NAND` sicher auf **`Q = 0`**.
- Gleichzeitig wird **`CLK` über ein `AND`-Gatter** `circuit-symbol:and caption="AND"` mit `nReset` verknüpft (`CLK_eff = CLK AND nReset`), sodass ein gedrücktes `Reset` jede Taktflanke unterdrückt.

| `Reset` | `CLK` | `D` | `Q` | `nQ` | Verhalten |
| :---: | :---: | :---: | :---: | :---: | :--- |
| `1` | *beliebig* | *beliebig* | `0` | `1` | **Asynchroner Reset** (`CLK` unterdrückt) |
| `0` | `↑` | `0` | `0` | `1` | **Übernahme `0`** bei steigender Flanke |
| `0` | `↑` | `1` | `1` | `0` | **Übernahme `1`** bei steigender Flanke |
| `0` | `0` / `1` | *beliebig* | *unverändert* | *unverändert* | **Halten** |

```circuit-sandbox
src: lcweb/tutorials/d-flip-flop-reset.lcweb
height: 380
autoStart: true
palette: switch, button, nand, not, and, probe
caption: D-Flip-Flop mit asynchronem Reset – setze Reset=1, um Q unabhängig von CLK sicher auf 0 zu ziehen
```

### Automatischer Power-On-Reset (POR)

In größeren Schaltungen (wie Zählern oder einer CPU) möchte man beim Simulationsstart nicht jedes Mal manuell auf `Reset` drücken. Dafür genügt ein **Sensor** `circuit-symbol:sensor caption="Sensor"` im **Sequenz-Modus**:

- Hinterlege am Sensor die Sequenz `0:1 2:0` (startet im Takt `0` mit `1` und fällt nach `2` Takten dauerhaft auf `0` zurück).
- Verknüpfe diesen Sensor-Ausgang über ein **`OR`-Gatter** `circuit-symbol:or caption="OR"` mit deinem manuellen `Reset`-Taster.

> [!TIP]
> So erhalten alle Flip-Flops beim Start automatisch einen kurzen, sauberen Reset-Impuls – und anschließend bleibt der manuelle Reset-Taster jederzeit voll nutzbar.

## 4-Bit-Binärzähler (aus `HA` & `DFF`)

Dieses Projekt verbindet die Bausteine aus den vorherigen Kapiteln zu einem **synchronen 4-Bit-Binärzähler** aus **4× `Half Adder` (`HA`)**, **4× `D-Flip-Flop` mit Reset (`DFF`)** und dem **Power-On-Reset-Sensor (`POR`)**:

- Der **Taktgeber** `circuit-symbol:clock caption="Taktgeber"` taktet **alle vier `DFF`-Stufen gleichzeitig (synchron)** über deren `>`-Eingänge; der **`POR`-Sensor** `circuit-symbol:sensor caption="POR"` (`0:1 2:0`) setzt beim Start alle vier `DFF`s über `R` sauber auf `0`, und die **Konstante `1`** `circuit-symbol:constant value=1 caption="Konstante 1"` liegt am `B`-Eingang des ersten `HA` an.
- Jeder `HA` addiert den aktuellen Ausgang `Q` seines zugehörigen `DFF` (`A`-Eingang) mit dem eingehenden Signal am `B`-Eingang. Der **`Sum`-Ausgang** geht zurück an den **`D`-Eingang desselben `DFF`**, während der Übertrag **`C`** den `B`-Eingang des nächsten `HA` speist – so liegt vor jeder steigenden Taktflanke der nächste Zählwert stabil an allen `D`-Eingängen an.
- Die vier grünen LEDs (`2^3`, `2^2`, `2^1`, `2^0` von links nach rechts) zählen binär von `0000` (`0`) bis `1111` (`15`) und springen danach wieder auf `0000`.

> **Tipp:** Über das **Schaltungs-Dropdown oben links** (oder per Doppelklick auf `HA` bzw. `DFF`) kannst du direkt in die eingebetteten Subschaltungen wechseln. Mit **Pause** und **Schritt (`F10`)** verfolgst du jeden Zählschritt in Ruhe.

```circuit-sandbox
src: lcweb/tutorials/4-bit-counter.lcweb
height: 380
autoStart: true
palette: clock, constant, led-green, probe
caption: Synchroner 4-Bit-Binärzähler aus 4× Half Adder, 4× D-Flip-Flop mit Reset und POR (2^3 bis 2^0)
```

> [!TIP]
> **Selbst ausprobieren:** Teste dein Wissen zu Flip-Flops und Zählern in den Quests [Flankendetektor (Rising Edge)](../quests/rising-edge-detector.md) und [Modulo-3-Zähler mit Reset](../quests/mod3-counter.md) – oder starte in der [Quest-Übersicht](../quests/overview.md).
