# Ein-/Ausgabe & Steuerung

Dieses Kapitel beschreibt alle Bauteile zur Signaleingabe, Takterzeugung, Stimulus-Steuerung und Schnittstellendefinition von Subschaltungen.

## Taster & Schalter (`button` / `switch`)

`circuit-symbol:button caption="Taster (Momentkontakt)"` `circuit-symbol:switch caption="Schalter (aus)"` `circuit-symbol:switch state=ON1 caption="Schalter (ein)"`

Taster und Schalter liefern ein 1-Bit-Signal (`0` oder `1`), das sich während der Simulation direkt per Mausklick oder Tastatur umschalten lässt:

- **Momenttaster (`isToggle = false`):** Bleibt nur aktiv (`1`), solange die Maustaste oder das konfigurierte Tastenkürzel gedrückt gehalten wird.
- **Rastschalter (`isToggle = true`):** Wechselt bei jedem Klick oder Tastendruck dauerhaft zwischen `0` und `1`.
- **Tastatur-Shortcuts:** Im [Eigenschaften-Dialog](../editor/interface.md#properties-dialog) (`F2`) kannst du für jeden Taster ein eigenes Tastenkürzel inklusive Modifikatoren (`Strg`, `Shift`, `Alt`) festlegen; das Kürzel wird direkt am Bauteil angezeigt.
- **Größe & Beschriftung:** Breite, Höhe im Raster und angezeigte `Notation` sind frei konfigurierbar.

## Konstante (`constant`)

`circuit-symbol:constant value=1 caption="1-Bit-Konstante"` `circuit-symbol:constant bitWidth=4 value=A caption="4-Bit-Konstante (0xA)"`

Eine **Konstante** liefert einen unveränderlichen digitalen Wert mit **`1..32` Bit** Breite.

- **Anzeigeformat:** Wahlweise hexadezimal oder dezimal.
- **Pin-Seite:** Der Ausgangs-Pin lässt sich auf `left`, `top`, `right` oder `bottom` legen, um Leitungen ohne Umwege anzubinden.

## Taktgeber (`clock`)

`circuit-symbol:clock caption="Taktgeber"`

Der **Taktgeber** erzeugt ein periodisches 1-Bit-Rechtecksignal (`0` ↔ `1`). Seine Geschwindigkeit richtet sich nach der globalen Simulationsfrequenz in der Statusleiste – im Modus **Max Speed** taktet er mit maximaler Worker-Rate, bei **Einzelschritt (`F10`)** schreitet die Simulation kontrolliert Schritt für Schritt voran.

## Sensor (`sensor`)

`circuit-symbol:sensor caption="Sensor"`

Der **Sensor** erzeugt programmierbare oder interaktive **`1..32`-Bit**-Eingangswerte und eignet sich für Testsequenzen, Tastatureingaben oder Zufallsdaten. Im Eigenschaften-Dialog stehen **8 Modi** zur Auswahl:

| Modus | Verhalten | Konfigurationsbeispiel |
| :--- | :--- | :--- |
| **`Random`** | Erzeugt bei jedem Takt zufällige Werte innerhalb der eingestellten Bitbreite. | `2:5` *(Zufallsintervall in Takten, Standard `10:20`)* |
| **`Manual`** | Ermöglicht die direkte Live-Eingabe eines Werts während der laufenden Simulation. | `1A` *(Hex-Startwert)* |
| **`Series`** | Gibt eine definierte Wertefolge einmalig der Reihe nach aus. | `0:1 2:A 5:F` *(`Tick:Hex-Wert`)* |
| **`Loop`** | Wiederholt eine definierte Wertefolge zyklisch in einer Endlosschleife. | `0:5 1:C` *(`Tick:Hex-Wert`, zyklisch)* |
| **`ASCII`** | Liefert Zeichencodes aus Tastatureingaben im ASCII-Format. | — |
| **`KeyCode`** | Liefert rohe Tastatur-KeyCodes bei Tastendruck während der Simulation. | — |
| **`Sequence`** | Spielt zeit- bzw. schrittgesteuerte Signalmuster ab. | — |
| **`Clock`** | Gibt einen taktgekoppelten Zähl- bzw. Taktwert aus. | — |

## Subschaltungs-Pins (`pinIn`, `pinOut` & bidirektionale Pins)

`circuit-symbol:pinIn caption="Eingangs-Pin"` `circuit-symbol:pinOut caption="Ausgangs-Pin"` `circuit-symbol:pin caption="Pin"`

**Pins** bilden die Schnittstelle einer Schaltung nach außen, sobald sie als **Subschaltung** in einer übergeordneten Schaltung verwendet wird:

- **Konfiguration:** Bitbreite (`1..32` Bit), `Notation`, Pin-Seite (`left`, `top`, `right`, `bottom`) und Pin-Reihenfolge am Subschaltungs-Symbol.
- **Bidirektionale Subschaltungs-Pins:** Wenn eine Subschaltung über gemeinsame Tri-State-Datenbusse sowohl liest als auch schreibt, unterstützt Logic Circuit Web bidirektionale Pin-Verbindungen über Hierarchiegrenzen hinweg (siehe auch [Tri-State-Treiber & Busgruppen](./gates-and-buses.md)).
