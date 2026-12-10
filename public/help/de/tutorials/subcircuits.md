# Modulare Subschaltungen

Sobald Schaltungen größer werden, lohnt sich die Aufteilung in wiederverwendbare **Subschaltungen**. Jede eigene Schaltung im Projekt – oder ein Baustein aus der Schaltungs-Bibliothek – lässt sich wie ein einzelnes Gatter in übergeordnete Schaltungen einbetten.

## Schnittstelle mit Eingangs- und Ausgangs-Pins

Damit eine Schaltung als Subschaltung verwendet werden kann, benötigt sie äußere Anschlüsse:

- **Eingangs-Pin** `circuit-symbol:pinIn caption="Eingangs-Pin"` und **Ausgangs-Pin** `circuit-symbol:pinOut caption="Ausgangs-Pin"` bilden die Schnittstelle zur übergeordneten Schaltung.
- Im [Eigenschaften-Dialog](../editor/interface.md#properties-dialog) (`F2`) legst du für jeden Pin eine `Notation`, die Bitbreite (`1..32` Bit) und die gewünschte Pin-Seite (`left`, `top`, `right`, `bottom`) fest.

## `Display-Shape`, `Display-Margins` & Pin-Reihenfolge

Über einen Doppelklick auf den **Schaltungsnamen über dem Canvas** (oder *Schaltung → Schaltungseigenschaften...*) steuerst du, wie die Schaltung als Subschaltungs-Block dargestellt wird:

- **Symbolform (`Display-Shape`):** Wähle zwischen `Rechteck`, `Anzeige` (für Schaltungen mit eingebetteten Displays), `MUX`, `DEMUX`, `ALU` (wie im Beispiel unten für `Half Adder` und `Full Adder` verwendet) und `Flip-Flop`.
- **`Display-Margins`:** Legt bei der Symbolform `Anzeige` den Innenabstand rund um sichtbare Anzeige-Elemente (z. B. LEDs oder 7-Segment-Anzeigen) fest.
- **Pin-Reihenfolge:** Ordne alle Eingangs- und Ausgangs-Pins je Seite so an, dass Leitungen in der übergeordneten Schaltung ohne unnötige Kreuzungen angeschlossen werden können.

## Praxisbeispiel: 2-Bit-Addierer aus `Half Adder` & `Full Adder`

Das folgende Beispiel kombiniert einen **Halbaddierer** (`Half Adder`) und einen **Volladdierer** (`Full Adder`) im `ALU`-Symbol zu einem **2-Bit-Addierer**:

- Bit 0 (`A0`, `B0`) wird vom `Half Adder` addiert; sein Übertrag `C` speist den `Cin`-Eingang des `Full Adder` für Bit 1 (`A1`, `B1`).
- Die beiden roten LEDs zeigen die 2-Bit-Summe, die gelbe LED den resultierenden Gesamtübertrag. Über *Im Editor öffnen* kannst du auch direkt zwischen den Subschaltungen wechseln.

```circuit-sandbox
src: lcweb/tutorials/subcircuit-adder.lcweb
height: 360
autoStart: true
palette: switch, led-red, led-yellow, pinIn, pinOut
caption: 2-Bit-Addierer aus Half Adder und Full Adder (beide als ALU-Subschaltungen)
```

### Blick in die Subschaltung `Full Adder`

So sieht die innere Verdrahtung des eingebetteten `Full Adder` mit seinen fünf äußeren Pins (`A`, `B`, `Cin` links; `S`, `Cout` rechts) aus:

```circuit-sandbox
src: lcweb/tutorials/subcircuit-adder.lcweb
circuit: Full Adder
height: 280
autoStart: false
palette: pinIn, pinOut, xor, and, or
caption: Innenansicht der Subschaltung „Full Adder“ mit ihren Schnittstellen-Pins
```

## Nächste Schritte

- Im nächsten Kapitel [Sequenzielle Logik & Zähler](./sequential-logic.md) verbindest du `Half Adder` und `D-Flip-Flop` zu einem 4-Bit-Binärzähler.
- **Selbst ausprobieren:** Wende dein Wissen über Subschaltungen in der Meister-Quest [4-Bit-ALU (ADD / XOR)](../quests/alu-4bit.md) an.
