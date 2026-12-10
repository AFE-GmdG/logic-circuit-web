# Kombinatorische Grundlagen

Dieser aufbauende Lernpfad führt dich anhand interaktiver Mini-Schaltungen von der ersten geschalteten LED über Addierer bis zum 2-zu-4-Decoder. Alle Schaltungen lassen sich direkt hier testen oder über den *Im Editor öffnen*-Button in der Vollansicht weiterbearbeiten.

## LED-Schalter

Die einfachste Schaltung verbindet einen **Schalter** `circuit-symbol:switch caption="Schalter A"` direkt mit einer **grünen LED** `circuit-symbol:led color=green state=ON1 caption="Grüne LED"`. Ist der Schalter aktiv (`1`), leuchtet die LED; im ausgeschalteten Zustand (`0`) bleibt sie dunkel.

```circuit-sandbox
src: lcweb/tutorials/led-switch.lcweb
height: 220
autoStart: true
palette: switch, led-green, not
caption: LED-Schalter – klicke auf Schalter A, um die grüne LED ein- und auszuschalten
```

> **Ausprobieren:** Stoppe die Simulation kurz, entferne die direkte Leitung und ziehe ein **`NOT`-Gatter** `circuit-symbol:not caption="NOT"` aus der Mini-Palette zwischen Schalter `A` und die grüne LED. Starte die Simulation wieder und beobachte, wie sich das Schaltverhalten umkehrt!

## Halbaddierer

Ein **Halbaddierer** addiert zwei 1-Bit-Eingänge (`A` und `B`) zu einer Summe (**`Sum`**) und einem Übertrag (**`Carry`**):

- Ein **`XOR`-Gatter** `circuit-symbol:xor caption="XOR"` liefert `Sum = 1`, wenn genau einer der beiden Eingänge `1` ist.
- Ein **`AND`-Gatter** `circuit-symbol:and caption="AND"` liefert `Carry = 1`, wenn beide Eingänge `1` sind (`1 + 1 = 10₂`).

| `A` | `B` | `Sum` | `Carry` |
| :---: | :---: | :---: | :---: |
| `0` | `0` | `0` | `0` |
| `0` | `1` | `1` | `0` |
| `1` | `0` | `1` | `0` |
| `1` | `1` | `0` | `1` |

```circuit-sandbox
src: lcweb/tutorials/half-adder.lcweb
height: 280
autoStart: true
palette: switch, xor, and, probe
caption: Halbaddierer – beobachte die Messsonden Sum und Carry beim Umschalten von A und B
```

## 1-Bit-Volladdierer

Um mehrstellige Binärzahlen zu addieren, muss zusätzlich ein eingehender Übertrag (**`C In`**) berücksichtigt werden. Der **1-Bit-Volladdierer** kombiniert dazu zwei Halbaddierer und ein **`OR`-Gatter** `circuit-symbol:or caption="OR"` für den Ausgangsübertrag:

- Das erste `XOR` bildet die Teilsumme `A ⊕ B`, das zweite `XOR` addiert `C In` zur Gesamtsumme **`Sum`**.
- Ein Übertrag **`Carry`** entsteht, wenn entweder `A ∧ B` aktiv ist **oder** die Teilsumme zusammen mit `C In` einen Übertrag erzeugt.

| `A` | `B` | `C In` | `Sum` | `Carry` |
| :---: | :---: | :---: | :---: | :---: |
| `0` | `0` | `0` | `0` | `0` |
| `1` | `0` | `0` | `1` | `0` |
| `1` | `1` | `0` | `0` | `1` |
| `1` | `1` | `1` | `1` | `1` |

```circuit-sandbox
src: lcweb/tutorials/full-adder.lcweb
height: 320
autoStart: true
palette: switch, xor, and, or, probe
caption: 1-Bit-Volladdierer – teste alle Kombinationen aus A, B und C In
```

## 2-zu-4-Decoder (ohne & mit Enable)

Ein **2-zu-4-Decoder** wandelt eine 2-Bit-Binärzahl (`A0`, `A1`) in genau **eine** von vier aktiven Ausgangsleitungen um. In der Sandbox unten stehen beide Varianten direkt nebeneinander:

- **Links (ohne Enable):** Zwei `NOT`-Gatter und vier `AND`-Gatter aktivieren je nach Kombination von `A0` und `A1` genau eine der vier roten LEDs (`00` → oben, `11` → unten).
- **Rechts (mit Enable):** Jedes `AND`-Gatter besitzt zusätzlich den Eingang **`Enable`**. Solange `Enable = 0` ist, bleiben alle vier Ausgänge gesperrt (`0`) – ein zentrales Prinzip für Chip-Select und Speicheradressierung.

```circuit-sandbox
src: lcweb/tutorials/decoder-2to4.lcweb
height: 400
autoStart: true
palette: switch, not, and, led-red
caption: 2-zu-4-Decoder – links ohne Enable, rechts mit schaltbarem Enable-Eingang
```

## Nächste Schritte

- Im nächsten Kapitel [Modulare Subschaltungen](./subcircuits.md) kapselst du Halb- und Volladdierer zu wiederverwendbaren Bausteinen und baust daraus einen 2-Bit-Addierer.
- **Selbst ausprobieren:** Baue diese Schaltungen direkt als interaktive Quests nach – z. B. [Halbaddierer](../quests/half-adder.md), [Volladdierer](../quests/full-adder.md) oder [2-zu-4-Decoder mit Enable](../quests/decoder-2to4-enable.md).
