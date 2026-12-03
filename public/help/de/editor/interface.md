# Benutzeroberfläche & Dialoge

Dieses Kapitel beschreibt den Aufbau des Schaltungs-Editors, die Arbeitsbereiche sowie die wichtigsten Dialoge und Diagnose-Ansichten.

## Oberfläche im Überblick

Die Arbeitsoberfläche von **Logic Circuit Web** gliedert sich in vier Hauptbereiche:

- **Header & Hauptmenü:** Enthält das Hauptmenü (*Datei / Projekt*, *Bearbeiten*, *Ansicht*, *Schaltung*, *Hilfe*), den Umschalter für die aktive Schaltung im Projekt sowie Schnellzugriffe auf Analyse-Werkzeuge, Kollaboration, MCP und die Online-Hilfe (`F1`).
- **Komponenten-Palette (Seitenleiste):** Über den Modus-Umschalter wechselst du zwischen **`Projekt`** (Ein-/Ausgabe, Logikgatter, Speicher, Anzeigen, eigene Subschaltungen und Textnotizen) und **`Bibliothek`** (lokale Schaltungs-Bibliothek `*.lclib` inklusive Standard-ICs). Jedes Bauteil zeigt eine Live-SVG-Vorschau; ein aktiver Bibliotheks-Bearbeitungsmodus wird farblich hervorgehoben.
- **Zeichenfläche (Canvas):** Das zoom- und panbare Schaltungsgitter. Verschieben des Ausschnitts erfolgt mit der **mittleren Maustaste** oder gedrückter **Leertaste** plus Ziehen; das **Mausrad** zoomt stufenlos auf die aktuelle Mauszeigerposition. Während einer Simulation visualisiert der Canvas Signalzustände entlang der Leitungen sowie Live-Overlays (z. B. LEDs, 7-Segment, Taster).
- **Statusleiste (StatusBar):** Unten angeordnete Leiste mit Simulationssteuerung (*Play*, *Pause / Einzelschritt `F10`*, *Stop*, Simulationsfrequenz bzw. *Max Speed*), Live-Raster-/Pixelkoordinaten, Auswahlzähler, Kollaborations-/MCP-Status, Sprachumschalter und Zoom-Steuerung inklusive Ursprung-Reset.

> **Hinweis zu eingebetteten Sandboxes in der Online-Hilfe:** In der Online-Hilfe scrollt die **`Leertaste`** standardmäßig die Hilfeseite. Nutze zum Verschieben des Ausschnitts innerhalb eingebetteter Mini-Schaltungen daher die **mittlere Maustaste** (im Haupt-Editor funktioniert weiterhin auch **`Leertaste` + Ziehen**).

![Umschalter zwischen Projekt- und Bibliotheks-Palette](png/editor/project-library.de.png)

![Statusleiste mit Simulationssteuerung, Koordinaten und Zoom](png/editor/statusbar.de.png)

## Projektweite Suche (`Strg + F`)

Mit **`Strg + F`** öffnest du die projektweite Suche. Sie durchsucht alle Schaltungen des Projekts nach Bauteilnamen, Notationen, Pin-Bezeichnungen, Schaltungsnamen und Textnotizen. Ein Klick auf einen Treffer wechselt bei Bedarf automatisch zur passenden Schaltung und zentriert den Canvas auf das gefundene Element.

## CleanUp-Visualisierung

Die **CleanUp-Visualisierung** macht ungenutzte Bauteile sowie offene oder nur teilweise beschaltete Multi-Bit-Busse direkt im Schaltplan sichtbar, indem sie ungenutzte Elemente und Leitungszweige abgeblendet darstellt. So erkennst du auf einen Blick, welche Signale tatsächlich zu einem Ausgang oder einer Anzeige beitragen.

In der folgenden Demo ist links der Pfad `A` & `1` → `AND` → gelbe LED vollständig verbunden. Rechts überträgt der 4-Bit-Bus zwischen den beiden Splittern nur Bit 0 (`1` → grüne LED), während die ungenutzte Konstante `1` (Bit 1), die offene rote LED (Bit 2) sowie ungenutzte Bus-Zweige abgeblendet erscheinen:

```circuit-sandbox
src: lcweb/editor/cleanup-demo.lcweb
height: 300
cleanup: true
autoStart: false
palette: switch, constant, and, led-green, led-yellow, led-red, splitter
caption: CleanUp-Visualisierung – ungenutzte Bauteile und offene Bus-Bits werden abgeblendet dargestellt
```

## Eigenschaften-Dialog {#properties-dialog}

Über den Eigenschaften-Dialog konfigurierst du einzelne Bauteile oder die aktive Schaltung:

- **Bauteile:** Doppelklick direkt auf das Bauteil, **`F2`** bei markiertem Bauteil oder Rechtsklick über das Kontextmenü (Bitbreite `1..32` Bit, Pin-Seite, `Notation`, Taster-Kürzel, Sensor-Modi sowie RAM/ROM-Startbelegung).
- **Aktive Schaltung:** Doppelklick auf den **Namen der aktiven Schaltung über dem Canvas**, **`F2`** ohne Auswahl oder *Schaltung → Schaltungseigenschaften...* (Name, Beschreibung, Kategorie, Symbolform `Rechteck`, `Anzeige`, `MUX`, `DEMUX`, `ALU`, `Flip-Flop`, `Display-Margins` und Pin-Reihenfolge). Ein Doppelklick auf die freie Zeichenfläche öffnet den Dialog bewusst nicht.

![Schaltungsname über dem Canvas für Schaltungseigenschaften](png/editor/circuit-name.png)

## Optionen {#options}

Im **Optionen-Dialog** (*Ansicht → Optionen...*) konfigurierst du globale Anwendungseinstellungen:

- **Sprache:** Automatische Browser-Erkennung oder feste Auswahl (Deutsch / Englisch).
- **Projektstart & Verzeichnisse:** Standard-Projektordner über die File System Access API.
- **Kollaboration & MCP:** Anzeigename, Cursor-Ausblendung sowie Custom-Sidecar-URL.

## Speicherinspektor {#memory-inspector}

Während einer laufenden Simulation öffnet ein Doppelklick auf einen **RAM-**, **ROM-** oder **GraphicsArray**-Baustein den Live-Speicherinspektor zur Echtzeit-Analyse und Bearbeitung von Speicherzellen.

## Weiterführende Kapitel

- [Workflows & Leitungsführung](./workflows.md)
- [Dateiformate & Zwischenablage](./files-and-formats.md)
- [Tastaturkürzel](./shortcuts.md)
