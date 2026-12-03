# Workflows & Leitungsführung

Dieses Kapitel erklärt alle grundlegenden Arbeitsschritte im Schaltungs-Editor – vom Platzieren und Drehen von Bauteilen über Leitungsverlegung und Rubberbanding bis hin zu Textnotizen und schaltungsbezogenem Undo/Redo.

## Bauteile platzieren & konfigurieren

Ziehe ein Bauteil – wie etwa einen Schalter `circuit-symbol:switch caption="Schalter"`, ein Gatter `circuit-symbol:and caption="AND"` oder eine LED `circuit-symbol:led color=green state=ON1 caption="LED"` – per Drag-and-Drop aus der Komponenten-Palette auf die Zeichenfläche.

- **Snap-to-Grid & Kollisionsprüfung:** Alle Bauteile rasten exakt auf dem Schaltungsgitter ein. Überlappungen mit anderen Symbolen werden beim Platzieren automatisch verhindert.
- **Konfigurieren (`F2` / Doppelklick):** Ein Doppelklick direkt auf ein Bauteil, **`F2`** bei markiertem Bauteil oder das Kontextmenü öffnet den [Eigenschaften-Dialog](./interface.md#properties-dialog) für dieses Bauteil (Bitbreite, Eingangsanzahl, Notationen, Tastatur-Shortcuts oder Startwerte). Um die Eigenschaften der **aktiven Schaltung** zu bearbeiten, doppelklickst du auf den **Schaltungsnamen über dem Canvas** oder drückst **`F2`** ohne Auswahl.

## Auswählen, Verschieben & Drehen

- **Einzel- und Mehrfachauswahl:** Klicke auf ein Bauteil oder eine Leitung, um sie zu markieren. Ziehe auf einer freien Fläche einen Rechteck-Auswahlrahmen auf, um mehrere Elemente gleichzeitig zu erfassen; mit **`Strg` + Klick** erweiterst oder reduzierst du die Auswahl.
- **90°-Rotation (`R` / `L`):** Drücke **`R`** (im Uhrzeigersinn) oder **`L`** (gegen den Uhrzeigersinn), um markierte Bauteile – auch während des schwebenden Einfügens – um 90° um ihr paritätskorrektes Rotationszentrum zu drehen.

## Leitungen verlegen, auftrennen & bündeln

- **Leitungen ziehen:** Klicke auf einen Ausgangs- oder Eingangs-Pin und ziehe eine Leitung bis zum Ziel-Pin oder direkt auf eine bestehende Leitung. An Kreuzungen auf derselben Leitungsspur entsteht automatisch ein Verbindungspunkt (Junction).
- **Leitungen auftrennen & löschen:** Markiere einzelne Leitungssegmente per Klick oder Auswahlrahmen und entferne sie mit **`Entf`**.
- **Multi-Bit-Busse & Splitter:** Leitungen übernehmen automatisch die Bitbreite (`1..32` Bit) der angeschlossenen Pins. Mit dem **Bus-Splitter** `circuit-symbol:splitter` fasst du Einzelleitungen zu einem Bus zusammen oder teilst einen Bus wieder in einzelne Bit-Bereiche auf.

## Rubberbanding & Schwebemodus (`Shift`)

Beim Verschieben bereits verdrahteter Bauteile bietet der Editor zwei Modi:

- **Rubberbanding (Standard):** Verbundene Leitungen bleiben an den Pins haften und werden beim Verschieben elastisch nachgeführt.
- **Schwebemodus (`Shift` halten):** Halte beim Verschieben **`Shift`** gedrückt, um die ausgewählten Bauteile von ihren Leitungen zu lösen und frei im Schwebemodus neu zu positionieren. Auch beim Einfügen aus der Zwischenablage (`Strg + V`) befinden sich Elemente zunächst im Schwebemodus. Beim Absetzen prüft der Editor auf Kollisionen mit anderen Bauteilen und verhindert das Platzieren bei Überlappung.

## Textnotizen

Mit dem Bauteil **Textnotiz** dokumentierst du Signalpfade, Wahrheitstabellen oder Hinweise direkt auf dem Schaltplan. Im Eigenschaften-Dialog lassen sich Schriftart, Zeilenhöhe und Größe im Raster anpassen.

## Undo/Redo pro Schaltung

Jede Schaltung (`LogicalCircuit`) im Projekt verwaltet ihren eigenen Undo-/Redo-Verlauf (**`Strg + Z`** / **`Strg + Y`**). Wenn du zwischen einer Hauptschaltung und einer Subschaltung wechselst, bleiben beide Bearbeitungsverläufe sauber getrennt.

## Weiterführende Kapitel

- [Dateiformate & Zwischenablage](./files-and-formats.md)
- [Tastaturkürzel](./shortcuts.md)
