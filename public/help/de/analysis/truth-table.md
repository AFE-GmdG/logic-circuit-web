# Wahrheitstabellen & `validators`-Filter {#truth-table}

Mit dem Wahrheitstabellen-Werkzeug (**`Strg + T`** oder *Schaltung → Wahrheitstabelle...*) überprüfst du kombinatorische Schaltungen systematisch über alle möglichen Eingangskombinationen hinweg und filterst gezielt nach bestimmten Zuständen oder Fehlern.

> **Hinweis zu `Strg + T` im Browser:** In regulären Browser-Tabs ist `Strg + T` fest für „Neuer Tab“ reserviert und lässt sich von Webseiten nicht immer abfangen (im installierten PWA-Fenster funktioniert der Shortcut direkt). Alternativ öffnest du die Wahrheitstabelle jederzeit über *Schaltung → Wahrheitstabelle...*.

## Voraussetzungen & Auswertung {#truth-table-generation}

Für eine Wahrheitstabelle wertet Logic Circuit Web ausschließlich echte Schnittstellen-Pins aus, die im aktiven Signalpfad liegen:

- **Eingänge (`circuit-symbol:pinIn`):** Jeder Eingangs-Pin erzeugt eine Eingangsspalte (auch Multi-Bit-Pins).
- **Ausgänge (`circuit-symbol:pinOut`):** Jeder Ausgangs-Pin erzeugt eine Ausgangsspalte.
- **Keine Buttons oder LEDs:** Interaktive `Button`-/`Switch`-Schalter und `LED`-Anzeigen dienen nur der Live-Bedienung auf dem Canvas und erscheinen nicht als Wahrheitstabellen-Spalten.

### Berechnung, Sortierung & Export

- **WebWorker & Zeilenlimit:** Die Auswertung läuft im Hintergrund-Worker bis zu einem Standardlimit von **`4096`** Zeilen. Bei größeren Eingangsbreiten solltest du vorab einen `validators`-Filter setzen, damit nur relevante Zeilen im Ergebnis landen.
- **Spaltensortierung:** Ein Klick auf einen Spaltenkopf sortiert auf- oder absteigend; mit **`Shift + Klick`** kombinierst du eine mehrstufige Sortierung über mehrere Spalten.
- **Filter-Verlauf:** Zuletzt genutzte Filter werden pro Schaltung gespeichert (bis zu **`15`** Einträge) und lassen sich über das Verlauf-Menü wieder aufrufen oder entfernen.
- **TSV-/CSV-Export:** Die aktuelle (gefilterte) Tabelle lässt sich direkt als TSV oder CSV in die Zwischenablage kopieren.

### Interaktives Beispiel: Halbaddierer

Probiere direkt hier die verschiedenen Filter-Presets aus oder gib eigene `validators`-Ausdrücke ein:

```truth-table-playground
src: lcweb/analysis/half-adder.lcweb
caption: "Halbaddierer (A, B → Sum, Carry)"
preset: Übertrag aktiv | Carry == 1
preset: Summe aktiv | Sum == 1
preset: Spezifikation prüfen | Sum == (A ^ B) && Carry == (A & B)
```

---

## Kombinatorik-Warnung & sequenzielle Schaltungen {#combinational-purity}

Eine Wahrheitstabelle setzt **rein kombinatorisches Verhalten** voraus – die Ausgänge dürfen also ausschließlich von den aktuellen Eingängen abhängen. Erkennt die Schaltungsanalyse zustandsbehaftete Elemente oder Rückkopplungen, erscheint im Dialog eine **Kombinatorik-Warnung**:

- **Rückkopplungsschleifen** (z. B. Flip-Flops, Latches, Speicherzellen)
- **Zustandsbehaftete Bauteile:** `RAM` (schreibbar), `Clock` (Taktgeber), `Sensor`, `Button` / `Switch` sowie `GraphicsArray`
- **Oszillation:** Falls sich ein Zustand für mindestens eine Eingangskombination nicht stabil einschwingt, bricht die Auswertung mit einer Oszillationsmeldung ab.

### Gegenbeispiel: D-Flip-Flop

Ein **D-Flip-Flop** speichert seinen vorherigen Zustand über Kreuzkopplungen (`NAND`-Rückkopplungsschleifen). Deshalb eignet er sich **nicht** für eine Wahrheitstabelle – die Warnung weist dich direkt auf die erkannten Schleifen hin:

```truth-table-playground
src: lcweb/analysis/d-flip-flop.lcweb
caption: "D-Flip-Flop (Negativbeispiel: Rückkopplungsschleife erkannt)"
```

---

## Filter-Logik & „Filter invertieren“ {#filter-inversion}

Jeder `validators`-Ausdruck wird pro Zeile zu einer 32-Bit-Ganzzahl ausgewertet:

- Ergebnis **`!= 0`**: Bedingung ist **wahr** (Zeile wird angezeigt).
- Ergebnis **`== 0`**: Bedingung ist **falsch** (Zeile wird ausgeblendet).

### Der Korrektheits-Trick: *Filter invertieren*

Wenn du eine Schaltung gegen ihre mathematische oder logische Spezifikation **beweisen** willst, drehst du den Filter mit der Option **Filter invertieren** um:

1. Formuliere im Filterfeld die **erwartete Soll-Gleichung** (z. B. `A + B + "C In" == Sum + (Carry << 1)`).
2. Aktiviere **Filter invertieren**.
3. **Ergebnis prüfen:**
   - **0 Treffer (leere Tabelle):** Jede einzige Eingangskombination erfüllt deine Gleichung – die Schaltung ist fehlerfrei.
   - **Mindestens 1 Treffer:** Jede angezeigte Zeile ist ein konkretes **Gegenbeispiel**, bei dem Soll und Ist voneinander abweichen.

---

## Vollständige `validators`-Syntax & Präzedenz {#validators-syntax}

### Pin-Variablen

- **Einfache Bezeichner:** Namen nach dem Muster `[_a-zA-Z][_a-zA-Z0-9]*` (Groß-/Kleinschreibung wird unterschieden, z. B. `A`, `Enable`, `Y0`).
- **Namen mit Leerzeichen oder Sonderzeichen:** In doppelte Anführungszeichen setzen, z. B. `"C In"` oder `"Data[0]"`. Ein Anführungszeichen im Namen wird mit `\"` maskiert.

### Zahlenliterale

Optionale Trennzeichen `_` oder `'` innerhalb von Zahlen sind erlaubt (z. B. `0b1010_0101` oder `0x1A'FF`):

| Format | Präfix | Bereich / Hinweis | Beispiel |
| :--- | :--- | :--- | :--- |
| **Binär** | `0b` / `0B` | Unsigned 32-Bit | `0b1010_0101` |
| **Hexadezimal** | `0x` / `0X` | Unsigned 32-Bit | `0xFF`, `0x1A_2B` |
| **Oktal** | führende `0` | Bis `0x7fffffff` | `077`, `0` |
| **Dezimal** | `1`–`9` | Bis `2_147_483_647` | `42`, `1_024` |

### Kommentare

Blockkommentare `/* ... */` werden beim Parsen ignoriert und eignen sich zum Dokumentieren komplexer Prüfausdrücke.

### Operatoren & Präzedenz (höchste zuerst)

> **Wichtiger Unterschied zu C / JavaScript:** Genau wie in LogicCircuit Desktop binden die **bitweisen Operatoren** (`<<`, `>>`, `&`, `^`, `|`) **stärker** als die arithmetischen Operatoren (`*`, `/`, `%`, `+`, `-`). Dadurch funktioniert z. B. `Carry << 1 | Sum == A + B + "C In"` direkt ohne zusätzliche Klammern um `Carry << 1 | Sum`.

| Priorität | Operatoren | Bedeutung & Hinweise |
| :---: | :--- | :--- |
| **1** | `(...)`, Literale, Pins, `fn(...)` | Klammerung, Konstanten, Pin-Werte, Funktionsaufrufe |
| **2** | `+`, `-`, `!`, `~` | Unäres Plus/Minus, logisches NICHT (`0 → 1`, sonst `0`), bitweises 32-Bit-NICHT |
| **3** | `<<`, `>>` | Bit-Shift links / arithmetischer Shift rechts (32-Bit) |
| **4** | `&` | Bitweises UND |
| **5** | `^` | Bitweises XOR |
| **6** | `\|` | Bitweises ODER |
| **7** | `*`, `/`, `%` | Multiplikation, Ganzzahl-Division (gegen `0` gerundet), Modulo; Division/Modulo durch `0` liefert `0` |
| **8** | `+`, `-` | Addition und Subtraktion (32-Bit-Zweierkomplement) |
| **9** | `<`, `<=`, `>`, `>=` | Vergleich (liefert `1` oder `0`) |
| **10** | `=`, `==`, `!=`, `<>` | Gleichheit (`=` und `==` sind identisch) / Ungleichheit (`!=` und `<>` sind identisch) |
| **11** | `&&` | Logisches UND (liefert `1` oder `0`) |
| **12** | `\|\|` | Logisches ODER (liefert `1` oder `0`) |

### Benutzerdefinierte Hilfsfunktionen

Am Anfang eines Filterausdrucks kannst du eine oder mehrere Hilfsfunktionen mit `:` definieren – wahlweise ohne oder mit Parametern – und anschließend den eigentlichen Filterausdruck notieren:

```text
expected: A + B + "C In"
parity(x, y, z): x ^ y ^ z
expected == (Carry << 1 | Sum) && Sum == parity(A, B, "C In")
```

- **Regeln & Trennung vom Prüfausdruck:** Es ist kein Semikolon erforderlich – nach dem `:` liest der Parser genau einen vollständigen Ausdruck als Funktionsrumpf; Leerzeichen oder Zeilenumbrüche trennen die Definition von der nächsten Funktion bzw. vom abschließenden Filterausdruck. Im Playground kannst du das Eingabefeld dafür über **Mehrzeilig** umschalten. Keine Rekursion, keine doppelten Funktions- oder Parameternamen und keine Namenskonflikte mit vorhandenen Pin-Namen der Schaltung.

---

## Interaktive Playgrounds: Volladdierer & 2-zu-4-Decoder {#playgrounds}

### Volladdierer (`"C In"`, Bit-Shifts & Hilfsfunktionen)

Teste im Volladdierer-Playground das Quoting von `"C In"`, die Bit-Shift-Präzedenz sowie eine vorgelagerte Hilfsfunktion `expected`:

```truth-table-playground
src: lcweb/analysis/full-adder.lcweb
caption: "Volladdierer (A, B, C In → Sum, Carry)"
preset: Soll-Gleichung (Shift-Präzedenz) | (Carry << 1 | Sum) == A + B + "C In"
preset: Hilfsfunktion expected | expected: A + B + "C In"\nexpected == (Carry << 1 | Sum)
preset: Mindestens 2 Eingänge aktiv | A + B + "C In" >= 2
preset: Alle Eingänge 1 | A & B & "C In"
```

### 2-zu-4-Decoder (`Enable` & One-Hot-Prüfung)

Prüfe beim 2-zu-4-Decoder, ob bei `Enable == 0` alle Ausgänge aus sind und bei `Enable == 1` stets genau ein Ausgang (`One-Hot`) aktiv ist:

```truth-table-playground
src: lcweb/analysis/decoder-2to4.lcweb
caption: "2-zu-4-Decoder mit Enable (A0, A1, Enable → Y0–Y3)"
preset: Decoder deaktiviert | Enable == 0 && (Y0 + Y1 + Y2 + Y3) == 0
preset: One-Hot-Prüfung (aktiviert) | Enable == 1 && (Y0 + Y1 + Y2 + Y3) == 1
preset: Ausgang Y2 aktiv | Y2 == 1
```
