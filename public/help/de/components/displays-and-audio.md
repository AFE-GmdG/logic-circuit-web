# Anzeigen & Audio

Dieses Kapitel beschreibt alle Ausgabe- und Diagnosebausteine – von Messsonden und Einzel-LEDs über 7-Segment-Anzeigen, LED-Matrizen und das GraphicsArray-VRAM bis hin zu Summer und Synthesizer.

## Messsonde (`probe`)

`circuit-symbol:probe caption="Messsonde"`

Die **Messsonde** zeigt digitale Werte mit **`1..32` Bit** live während der Simulation an und zeichnet automatisch jeden Signalwechsel für die Analyse auf:

- **Anzeigeformat:** Im [Eigenschaften-Dialog](../editor/interface.md#properties-dialog) wählst du zwischen **Hexadezimal (`Hex`)**, **Dezimal (`Dez`)** und **Binär (`Bin`)**.
- **Oszilloskop & Einzelsonden-Verlauf:** Alle Messsonden einer Schaltung speisen das interaktive Oszilloskop (`Strg + O`); ein Doppelklick auf eine einzelne Sonde während der Simulation öffnet deren individuellen Signalverlauf.

## Einzel-LEDs (`led`)

Einzel-LEDs visualisieren ein 1-Bit-Signal in vier wählbaren Farben (**Rot**, **Gelb**, **Grün**, **Blau**) und drei Signalzuständen:

- **Hochohmig (`Z` / `OFF`):** `circuit-symbol:led color=red state=OFF caption="Rote LED (Hochohmig)"` `circuit-symbol:led color=yellow state=OFF caption="Gelbe LED (Hochohmig)"` `circuit-symbol:led color=green state=OFF caption="Grüne LED (Hochohmig)"` `circuit-symbol:led color=blue state=OFF caption="Blaue LED (Hochohmig)"`
- **Aus (`0` / `ON0`):** `circuit-symbol:led color=red state=ON0 caption="Rote LED (Aus)"` `circuit-symbol:led color=yellow state=ON0 caption="Gelbe LED (Aus)"` `circuit-symbol:led color=green state=ON0 caption="Grüne LED (Aus)"` `circuit-symbol:led color=blue state=ON0 caption="Blaue LED (Aus)"`
- **An (`1` / `ON1`):** `circuit-symbol:led color=red state=ON1 caption="Rote LED (An)"` `circuit-symbol:led color=yellow state=ON1 caption="Gelbe LED (An)"` `circuit-symbol:led color=green state=ON1 caption="Grüne LED (An)"` `circuit-symbol:led color=blue state=ON1 caption="Blaue LED (An)"`

## 7-Segment-Anzeige (`sevenSegment`)

```circuit-symbol
type: sevenSegment
caption: 7-Segment-Anzeige
```

Die **7-Segment-Anzeige** stellt Ziffern und Zeichen über sieben Segmente (`a`–`g`) sowie optional einen achten Dezimalpunkt (`dp`) dar. Farbe und Ansteuerung lassen sich im Eigenschaften-Dialog festlegen.

## LED-Matrix (`ledMatrix`)

```circuit-symbol
type: ledMatrix
rows: 4
columns: 4
caption: 4×4-LED-Matrix
```

Die **LED-Matrix** stellt ein frei konfigurierbares Raster aus **`1..10` Zeilen × `1..10` Spalten** dar (begrenzt auf maximal 10, damit die Eingänge auch bei 3 Bit pro LED unter 32 Bit bleiben):

- **Betriebsarten:** **`Individual`** (dedizierte Eingänge pro Zeile/Spalte) oder **`Selector`** (adressierte Ansteuerung).
- **Zellform & Farbe:** Runde (`round`) oder rechteckige (`rect`) LED-Zellen in den vier Display-Farben.

## GraphicsArray-VRAM (`graphicsArray`)

```circuit-symbol
type: graphicsArray
caption: GraphicsArray-VRAM
```

Das **GraphicsArray** ist ein speicherbasiertes Grafikdisplay mit eigenem Bildspeicher (VRAM):

- **Auflösung & Zoom:** Breite `1..640` px (Standard `160`), Höhe `1..480` px (Standard `120`), Anzeige-Zoom `1..4`.
- **Farbtiefe & Busbreite:** Farbtiefe `1, 2, 4` oder `8` Bit pro Pixel sowie Datenbusbreite `1, 2, 4, 8, 16` oder `32` Bit.
- **Startmodus & Speicherinspektor:** Initialisierung wahlweise mit `random`, `zeros` oder `ones`; während einer laufenden Simulation öffnet ein Doppelklick den [Live-Speicherinspektor](../editor/interface.md#memory-inspector).

## Audio: Summer (`sound`) & Synthesizer (`synthesizer`)

```circuit-symbol
type: sound
caption: Summer (Sound)
```
```circuit-symbol
type: synthesizer
caption: Synthesizer
```

- **Summer (`sound`):** Gibt bei aktivem 1-Bit-Eingang einen festen Ton über die Web Audio API aus. Frequenz (`20..20000` Hz, Standard `440` Hz) und Wellenform (`sine`, `triangle`, `square`, `sawtooth`) sind konfigurierbar.
- **Synthesizer (`synthesizer`):** Ermöglicht mehrstufige Klangerzeugung über einen 8-Bit-Steuer-/Tonhöheneingang inklusive wählbarer Wellenform- und Rausch-Modi.
